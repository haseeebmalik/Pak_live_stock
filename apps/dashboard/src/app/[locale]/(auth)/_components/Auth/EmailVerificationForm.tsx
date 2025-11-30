"use client"

import { useCallback, useEffect, useState } from "react"

import { Button } from "@package/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@package/ui/card"
import { CheckCircle, Loader2, XCircle } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"

interface EmailVerificationFormProps {
  token?: string
}

export function EmailVerificationForm({ token }: EmailVerificationFormProps) {
  const [loading, setLoading] = useState(false)
  const [verified, setVerified] = useState(false)
  const [error, setError] = useState("")
  const [email, setEmail] = useState<string>("")
  const [resendLoading, setResendLoading] = useState(false)
  const [resendSuccess, setResendSuccess] = useState(false)
  const router = useRouter()
  const { locale } = useLocale()

  const handleVerification = useCallback(
    async (verificationToken: string) => {
      setLoading(true)
      setError("")

      try {
        // Use GET method with token as URL parameter
        const response = await fetch(
          `/api/auth/verify-email?token=${encodeURIComponent(verificationToken)}`,
          {
            method: "GET",
          }
        )

        const data = await response.json()

        if (response.ok) {
          setVerified(true)
          // Redirect to signin after 3 seconds (with locale so PostSigninRedirect can handle pending actions)
          setTimeout(() => {
            router.push(`/${locale}/signin`)
          }, 3000)
        } else {
          setError(data.message || "Failed to verify email")
          // If token expired, store the email for resend functionality
          if (data.expired && data.email) {
            setEmail(data.email)
          }
        }
      } catch (err) {
        setError("An error occurred during verification")
      } finally {
        setLoading(false)
      }
    },
    [router, locale]
  )

  useEffect(() => {
    const controller = new AbortController()

    async function verifyEmail() {
      if (!token) {
        setError("No verification token provided")
        return
      }

      try {
        await handleVerification(token)
      } catch (error) {
        if (!controller.signal.aborted) {
          setError("Failed to verify email")
        }
      }
    }

    verifyEmail().catch((error) => {
      if (!controller.signal.aborted) {
        // eslint-disable-next-line no-console
        console.error("Email verification failed:", error)
        setError("Failed to verify email")
      }
    })

    return () => controller.abort()
  }, [token, handleVerification])

  const getContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-center text-muted-foreground">
            Verifying your email address...
          </p>
        </div>
      )
    }

    if (verified) {
      return (
        <div className="flex flex-col items-center space-y-4">
          <CheckCircle className="size-8 text-green-500" />
          <p className="text-center font-medium text-green-700">
            Email verified successfully!
          </p>
          <p className="text-center text-sm text-muted-foreground">
            You will be redirected to the sign in page in a few seconds.
          </p>
          <Button
            asChild
            className="w-full bg-orange-600 text-white hover:bg-orange-700"
          >
            <Link href={`/${locale}/signin`}>Continue to Sign In</Link>
          </Button>
        </div>
      )
    }

    if (error) {
      const handleResend = async () => {
        if (!email) return

        try {
          setResendLoading(true)
          setResendSuccess(false)
          setError("")

          const response = await fetch("/api/auth/verify-email", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email }),
          })

          const data = await response.json()

          if (response.ok) {
            setResendSuccess(true)
            setTimeout(() => setResendSuccess(false), 3000)
          } else {
            setError(data.message || "Failed to resend verification email")
          }
        } catch (err) {
          setError("An error occurred while resending the email")
        } finally {
          setResendLoading(false)
        }
      }

      return (
        <div className="flex flex-col items-center space-y-4">
          <XCircle className="size-8 text-red-500" />
          <p className="text-center font-medium text-red-700">
            Verification Failed
          </p>
          <p className="text-center text-sm text-muted-foreground">{error}</p>
          {email && (
            <div className="w-full space-y-2">
              <Button
                className="w-full bg-orange-600 text-white hover:bg-orange-700"
                disabled={resendLoading}
                isLoading={resendLoading}
                onClick={handleResend}
              >
                {resendSuccess ? "Email sent!" : "Resend verification email"}
              </Button>
              {resendSuccess && (
                <p className="text-center text-sm text-green-600">
                  Verification email has been resent successfully.
                </p>
              )}
            </div>
          )}
          <div className="flex w-full flex-col space-y-2">
            <Button asChild className="w-full" variant="outline">
              <Link href={`/${locale}/signup`}>Create New Account</Link>
            </Button>
            <Button asChild className="w-full" variant="outline">
              <Link href={`/${locale}/signin`}>Back to Sign In</Link>
            </Button>
          </div>
        </div>
      )
    }

    return null
  }

  return (
    <Card className="mx-auto w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-2xl">Email Verification</CardTitle>
        <CardDescription>
          {!token
            ? "Invalid verification link"
            : "Verifying your email address"}
        </CardDescription>
      </CardHeader>
      <CardContent>{getContent()}</CardContent>
    </Card>
  )
}
