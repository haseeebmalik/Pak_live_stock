import type { FormEvent } from "react"
import { useCallback, useState } from "react"

import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signinSchema,
  signupSchema,
} from "@package/validations"
import { useRouter } from "next/navigation"
import { getSession, signIn } from "next-auth/react"

import type { BuiltInProviderType } from "next-auth/providers/index"
import type { LiteralUnion } from "next-auth/react"

import { useLocale } from "@/hooks/useLocale"

type UseSignInProps = {
  isSignUp?: boolean
  acceptTerms?: boolean
}

export function useSignIn({
  isSignUp = false,
  acceptTerms = false,
}: UseSignInProps) {
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showModal, setshowModal] = useState(false)
  const router = useRouter()
  const { locale } = useLocale()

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
            `Failed to sign ${isSignUp ? "up" : "in"}. Please try again.`
          )
        }

        if (signInResponse?.ok && signInResponse.url) {
          setshowModal(true)
        }
      } catch (error) {
        setError("An error occurred. Please try again.")
      } finally {
        setLoading(false)
      }
    },
    [email, isSignUp]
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
          setError("Please check your email and password format.")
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
          setError("Invalid email or password. Please try again.")
          throw new Error("Invalid credentials.")
        }

        // Handle successful login - wait for session to be ready before redirect
        if (signInResponse?.ok) {
          // Wait for session to be properly loaded
          await getSession()

          // Redirect to signin page so PostSigninRedirect component can handle the redirect
          // This ensures pending actions from marketing site are properly handled
          router.push(`/${locale}/signin`)
          return // Don't set loading to false as we're redirecting
        }
      } catch (error) {
        setError("An error occurred. Please try again.")
        throw error
      } finally {
        setLoading(false)
      }
    },
    [router, locale]
  )

  // For email/password registration
  const handleEmailPasswordSignUp = useCallback(
    async (signUpData: {
      email: string
      password: string
      name: string
      turnstileToken?: string
      acceptTerms: boolean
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
          acceptTerms: signUpData.acceptTerms,
        })
        if (!parsed.success) {
          setError("Please check your name, email, and password requirements.")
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
            acceptTerms: signUpData.acceptTerms,
          }),
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || "Failed to register")
        }

        // Show email verification modal instead of signing in automatically
        setshowModal(true)
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "An error occurred during registration. Please try again."
        )
        // Re-throw so the calling form can display the error message
        throw error instanceof Error
          ? error
          : new Error(
              "An error occurred during registration. Please try again."
            )
      } finally {
        setLoading(false)
      }
    },
    []
  )

  // For OAuth providers
  const handleLoginWithProvider = useCallback(
    async (
      provider: LiteralUnion<BuiltInProviderType> | undefined,
      turnstileToken?: string
    ) => {
      try {
        // Validate terms acceptance for signup
        if (isSignUp && !acceptTerms) {
          setError(
            "You must accept the Terms of Service and Privacy Policy to continue."
          )
          return
        }

        setLoading(true)

        // Store terms acceptance in sessionStorage for OAuth callback validation
        if (isSignUp && acceptTerms) {
          sessionStorage.setItem("oauth_acceptTerms", "true")
        }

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

        // Redirect to signin page after OAuth callback so PostSigninRedirect component can handle the redirect
        // This ensures pending actions from marketing site are properly handled
        await signIn(provider, { callbackUrl: `/${locale}/signin` })
      } catch (error) {
        setError("An error occurred. Please try again.")
        setLoading(false)
      }
    },
    [isSignUp, acceptTerms, locale]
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
          setError("Please enter a valid email address.")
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
          }),
        })

        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.message || "Failed to send reset email")
        }

        // Success is handled by the component
      } finally {
        setLoading(false)
      }
    },
    []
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
          setError("Please meet the password requirements.")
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
          throw new Error(data.message || "Failed to reset password")
        }

        // Success is handled by the component
      } catch (e) {
        if (e instanceof Error) {
          throw e
        }
        throw new Error("An unknown error occurred")
      } finally {
        setLoading(false)
      }
    },
    []
  )

  // For resending verification email
  const handleResendVerification = useCallback(async () => {
    try {
      setError("")
      setLoading(true)

      if (!email) {
        setError("Email is required")
        return
      }

      const response = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Failed to resend verification email")
      }

      // Success - email sent
      return { success: true, message: data.message }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to resend verification email"
      setError(errorMessage)
      throw error
    } finally {
      setLoading(false)
    }
  }, [email])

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
