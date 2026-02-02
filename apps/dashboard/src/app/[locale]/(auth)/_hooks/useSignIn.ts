/*eslint-disable import/order, @typescript-eslint/no-unnecessary-condition*/
import type { FormEvent } from "react"
import { useCallback, useState } from "react"
import { useTranslation } from "react-i18next"

import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signinSchema,
  signupSchema,
} from "@package/validations"
import { getSession, signIn } from "next-auth/react"

import type { BuiltInProviderType } from "next-auth/providers/index"
import type { LiteralUnion } from "next-auth/react"

import { useLocale } from "@/hooks/useLocale"

type UseSignInProps = {
  isSignUp?: boolean
}

export function useSignIn({ isSignUp = false }: UseSignInProps) {
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showModal, setshowModal] = useState(false)
  const { locale } = useLocale()
  const { t } = useTranslation("auth")

  // For magic link authentication
  const handleLoginWithEmail = useCallback(
    async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault()

      try {
        setError("")
        setLoading(true)

        const signInResponse = await signIn("email", {
          redirect: false,
          callbackUrl: "/",
          email: email,
        })

        if (signInResponse?.error) {
          setError(
            isSignUp ? t("errors.failedToSignUp") : t("errors.failedToSignIn")
          )
        }

        if (signInResponse?.ok && signInResponse.url) {
          setshowModal(true)
        }
      } catch (error) {
        setError(t("errors.tryAgain"))
      } finally {
        setLoading(false)
      }
    },
    [email, isSignUp, t]
  )

  // For email/password authentication
  const handleEmailPasswordSignIn = useCallback(
    async (email: string, password: string, turnstileToken?: string) => {
      try {
        setError("")
        setLoading(true)

        // Validate client-side
        const parsed = signinSchema.safeParse({
          email,
          password,
          turnstileToken,
        })
        if (!parsed.success) {
          setError(t("validation.checkEmailAndPassword"))
          throw new Error("Invalid input.")
        }

        const signInResponse = await signIn("credentials", {
          redirect: false,
          callbackUrl: "/",
          email,
          password,
          // Turnstile token (if enabled)
          turnstileToken,
        })

        if (signInResponse?.error) {
          setError(t("errors.invalidEmailOrPassword"))
          throw new Error("Invalid credentials.")
        }

        // Handle successful login - immediately check onboarding status and redirect
        if (signInResponse?.ok) {
          // Get fresh session immediately to check onboarding status
          const session = await getSession()

          // Immediately redirect based on onboarding status - no delay
          if (session?.user && !session.user.hasOnboarded) {
            // User hasn't onboarded - redirect directly to onboarding
            window.location.href = `/${locale}/onboarding`
            return // Don't set loading to false as we're redirecting
          }

          // User has onboarded - check for pending actions or redirect to dashboard
          const { getAndClearOrderAction } = await import(
            "@/lib/marketing-auth"
          )
          const pendingAction = getAndClearOrderAction()

          if (pendingAction) {
            const { orderId, action } = pendingAction
            if (action === "offer") {
              window.location.href = `/${locale}/seller/orders/${orderId}/negotiate`
            } else {
              window.location.href = `/${locale}/client/orders/${orderId}`
            }
          } else {
            window.location.href = `/${locale}/`
          }
          return // Don't set loading to false as we're redirecting
        }
      } catch (error) {
        setError(t("errors.tryAgain"))
        throw error
      } finally {
        setLoading(false)
      }
    },
    [locale, t]
  )

  // For email/password registration
  const handleEmailPasswordSignUp = useCallback(
    async (signUpData: {
      email: string
      password: string
      name: string
      turnstileToken?: string
    }) => {
      try {
        setError("")
        setLoading(true)

        // Get parentRef from localStorage if available
        const { getParentRef } = await import("@/lib/marketing-auth")
        const parentRef = getParentRef()

        // Client-side validation
        const parsed = signupSchema.safeParse({
          email: signUpData.email,
          password: signUpData.password,
          name: signUpData.name,
          "cf-turnstile-response": signUpData.turnstileToken,
          parentRef: parentRef || undefined,
        })
        if (!parsed.success) {
          setError(t("validation.checkNameEmailPassword"))
          throw new Error("Invalid input.")
        }

        // First register the user
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: signUpData.email,
            password: signUpData.password,
            name: signUpData.name,
            // REST field name per plan
            "cf-turnstile-response": signUpData.turnstileToken,
            parentRef: parentRef || undefined,
            locale: locale ?? undefined,
          }),
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || t("errors.failedToRegister"))
        }

        // Show email verification modal instead of signing in automatically
        setshowModal(true)
      } catch (error) {
        setError(
          error instanceof Error ? error.message : t("errors.registrationError")
        )
        // Re-throw so the calling form can display the error message
        throw error instanceof Error
          ? error
          : new Error(t("errors.registrationError"))
      } finally {
        setLoading(false)
      }
    },
    [locale, t]
  )

  // For OAuth providers
  const handleLoginWithProvider = useCallback(
    async (
      provider: LiteralUnion<BuiltInProviderType> | undefined,
      turnstileToken?: string
    ) => {
      try {
        setLoading(true)

        // Store Turnstile token in cookie for server-side verification during OAuth callback
        // The cookie will be accessible in the JWT callback on the server
        if (turnstileToken) {
          // Set cookie with 5 minute expiry (enough time for OAuth redirect)
          document.cookie = `oauth_turnstileToken=${encodeURIComponent(turnstileToken)}; path=/; max-age=300; SameSite=Lax`
        }

        // Store parentRef in cookie for server-side processing during OAuth callback
        // Get parentRef from localStorage if available (same as email/password signup)
        const { getParentRef } = await import("@/lib/marketing-auth")
        const parentRef = getParentRef()
        if (parentRef) {
          // Set cookie with 5 minute expiry (enough time for OAuth redirect)
          document.cookie = `oauth_parentRef=${encodeURIComponent(parentRef)}; path=/; max-age=300; SameSite=Lax`
        }

        // Redirect to signin page - middleware will handle redirectAfterSignin cookie
        // and redirect to the stored path after authentication
        // Middleware will also handle redirecting to onboarding if needed
        await signIn(provider, { callbackUrl: `/${locale}/signin` })
      } catch (error) {
        setError(t("errors.tryAgain"))
        setLoading(false)
      }
    },
    [locale, t]
  )

  // For password reset request
  const handlePasswordResetRequest = useCallback(
    async (email: string, turnstileToken?: string) => {
      try {
        setLoading(true)

        const parsed = forgotPasswordSchema.safeParse({
          email,
          "cf-turnstile-response": turnstileToken,
        })
        if (!parsed.success) {
          setError(t("validation.enterValidEmail"))
          return
        }

        const response = await fetch("/api/auth/password/reset", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            "cf-turnstile-response": turnstileToken,
            locale: locale ?? undefined,
          }),
        })

        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.message || t("errors.failedToSendResetEmail"))
        }

        // Success is handled by the component
      } finally {
        setLoading(false)
      }
    },
    [locale, t]
  )

  // For password reset verification
  const handlePasswordReset = useCallback(
    async (password: string, token: string, turnstileToken?: string) => {
      try {
        setLoading(true)

        const parsed = resetPasswordSchema.safeParse({
          password,
          token,
          "cf-turnstile-response": turnstileToken,
        })
        if (!parsed.success) {
          setError(t("validation.meetPasswordRequirements"))
          throw new Error("Invalid input.")
        }

        const response = await fetch("/api/auth/password/verify", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            password,
            token,
            "cf-turnstile-response": turnstileToken,
          }),
        })

        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.message || t("errors.failedToResetPassword"))
        }

        // Success is handled by the component
      } catch (e) {
        if (e instanceof Error) {
          throw e
        }
        throw new Error(t("errors.unknownError"))
      } finally {
        setLoading(false)
      }
    },
    [t]
  )

  // For resending verification email
  const handleResendVerification = useCallback(async () => {
    try {
      setError("")
      setLoading(true)

      if (!email) {
        setError(t("validation.emailRequired"))
        return
      }

      const response = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, locale: locale ?? undefined }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || t("errors.failedToResendVerification"))
      }

      // Success - email sent
      return { success: true, message: data.message }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : t("errors.failedToResendVerification")
      setError(errorMessage)
      throw error
    } finally {
      setLoading(false)
    }
  }, [email, locale, t])

  return {
    error,
    email,
    setEmail,
    showModal,
    setshowModal,
    handleLoginWithEmail,
    handleEmailPasswordSignIn,
    handleEmailPasswordSignUp,
    handleLoginWithProvider,
    handlePasswordResetRequest,
    handlePasswordReset,
    handleResendVerification,
    loading,
  }
}
