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

interface EmailVerificationFormProps {
  token?: string
}

export function EmailVerificationForm({ token }: EmailVerificationFormProps) {
  const [loading, setLoading] = useState(false)
  const [verified, setVerified] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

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
          // Redirect to signin after 3 seconds
          setTimeout(() => {
            router.push("/signin")
          }, 3000)
        } else {
          setError(data.message || "Failed to verify email")
        }
      } catch (err) {
        setError("An error occurred during verification")
      } finally {
        setLoading(false)
      }
    },
    [router]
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
          <Button asChild className="w-full">
            <Link href="/signin">Continue to Sign In</Link>
          </Button>
        </div>
      )
    }

    if (error) {
      return (
        <div className="flex flex-col items-center space-y-4">
          <XCircle className="size-8 text-red-500" />
          <p className="text-center font-medium text-red-700">
            Verification Failed
          </p>
          <p className="text-center text-sm text-muted-foreground">{error}</p>
          <div className="flex w-full flex-col space-y-2">
            <Button asChild className="w-full">
              <Link href="/signup">Create New Account</Link>
            </Button>
            <Button asChild className="w-full" variant="outline">
              <Link href="/signin">Back to Sign In</Link>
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
