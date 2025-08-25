import type { FormEvent } from "react"
import { useCallback, useState } from "react"

import { useRouter } from "next/navigation"
import { getSession, signIn } from "next-auth/react"

import type { BuiltInProviderType } from "next-auth/providers/index"
import type { LiteralUnion } from "next-auth/react"

type UseSignInProps = {
  isSignUp?: boolean
}

export function useSignIn({ isSignUp = false }: UseSignInProps) {
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showModal, setshowModal] = useState(false)
  const router = useRouter()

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
    async (e: FormEvent<HTMLFormElement>, password: string) => {
      e.preventDefault()

      try {
        setError("")
        setLoading(true)

        const signInResponse = await signIn("credentials", {
          redirect: false,
          callbackUrl: "/",
          email,
          password,
        })

        if (signInResponse?.error) {
          setError("Invalid email or password. Please try again.")
          return
        }

        // Handle successful login - wait for session to be ready before redirect
        if (signInResponse?.ok) {
          // Wait for session to be properly loaded
          await getSession()

          // Now redirect with router.push
          router.push("/")
          return // Don't set loading to false as we're redirecting
        }
      } catch (error) {
        setError("An error occurred. Please try again.")
      } finally {
        setLoading(false)
      }
    },
    [email, router]
  )

  // For email/password registration
  const handleEmailPasswordSignUp = useCallback(
    async (e: FormEvent<HTMLFormElement>, password: string, name: string) => {
      e.preventDefault()

      try {
        setError("")
        setLoading(true)

        // First register the user
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password, name }),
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
      } finally {
        setLoading(false)
      }
    },
    [email]
  )

  // For OAuth providers
  const handleLoginWithProvider = useCallback(
    async (provider: LiteralUnion<BuiltInProviderType> | undefined) => {
      try {
        setLoading(true)
        await signIn(provider, { callbackUrl: "/" })
      } catch (error) {
        setError("An error occurred. Please try again.")
        setLoading(false)
      }
    },
    []
  )

  // For password reset request
  const handlePasswordResetRequest = useCallback(async (email: string) => {
    try {
      setLoading(true)

      const response = await fetch("/api/auth/password/reset", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || "Failed to send reset email")
      }

      // Success is handled by the component
    } finally {
      setLoading(false)
    }
  }, [])

  // For password reset verification
  const handlePasswordReset = useCallback(
    async (password: string, token: string) => {
      try {
        setLoading(true)

        const response = await fetch("/api/auth/password/verify", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ password, token }),
        })

        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.message || "Failed to reset password")
        }

        // Success is handled by the component
      } finally {
        setLoading(false)
      }
    },
    []
  )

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
    loading,
  }
}
