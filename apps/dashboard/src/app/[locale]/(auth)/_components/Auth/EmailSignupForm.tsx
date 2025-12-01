"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import { Checkbox } from "@package/ui/checkbox"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import { EyeIcon, EyeOffIcon } from "lucide-react"

import type { TurnstileStatus } from "@/hooks/useTurnstile"

import { useLocale } from "@/hooks/useLocale"
import { isTurnstileEnabled } from "@/lib/turnstile.client"

// Helper function to get marketing site URL
function getMarketingUrl() {
  // If marketing URL is explicitly set, use it
  if (process.env.NEXT_PUBLIC_MARKETING_APP_URL) {
    const url = new URL(process.env.NEXT_PUBLIC_MARKETING_APP_URL)
    return url.toString().replace(/\/$/, "") // Remove trailing slash
  }

  // Otherwise, derive from app URL
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  const url = new URL(appUrl)

  if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
    // Remove 'app.' subdomain to get marketing site
    // If hostname doesn't start with 'app.', replace will just return original (safe)
    url.hostname = url.hostname.replace(/^app\./, "")
  } else {
    // In development, marketing site is typically on port 3001
    url.port = "3001"
  }
  return url.toString().replace(/\/$/, "") // Remove trailing slash
}

type EmailSignupFormProps = {
  email: string
  setEmail: (email: string) => void
  acceptTerms: boolean
  setAcceptTerms: (accepted: boolean) => void
  onSubmit: (signUpData: {
    email: string
    password: string
    name: string
    turnstileToken?: string
    acceptTerms: boolean
  }) => Promise<void>
  turnstileStatus: TurnstileStatus
  setTurnstileStatus: (status: TurnstileStatus) => void
  executeTurnstile: React.MutableRefObject<(() => void) | undefined>
  setPendingAction: (action: (token: string) => Promise<void>) => void
  turnstileWidget?: React.ReactNode
}

export function EmailSignupForm({
  email,
  setEmail,
  acceptTerms,
  setAcceptTerms,
  onSubmit,
  turnstileStatus,
  // setTurnstileStatus,
  executeTurnstile,
  setPendingAction,
  turnstileWidget,
}: EmailSignupFormProps) {
  const { locale } = useLocale()
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [name, setName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const enabled = isTurnstileEnabled()

  const handleSubmit = async (token?: string) => {
    // Basic validation
    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }
    const passwordRegex = /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/
    if (!passwordRegex.test(password)) {
      setError(
        "Password needs 8+ characters, one uppercase, one number, and one special character."
      )
      return
    }
    if (!acceptTerms) {
      setError(
        "You must accept the Terms of Service and Privacy Policy to continue."
      )
      return
    }

    setIsLoading(true)
    setError(null)
    try {
      await onSubmit({
        email,
        password,
        name,
        turnstileToken: token,
        acceptTerms,
      })
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "An unexpected error occurred.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (enabled) {
      // Store submit handler that captures current form state
      setPendingAction(async (token: string) => {
        await handleSubmit(token)
      })
      executeTurnstile.current?.()
    } else {
      await handleSubmit()
    }
  }

  const isVerifying = turnstileStatus === "verifying"
  const isWidgetLoading =
    enabled && (turnstileStatus === "loading" || turnstileStatus === "idle")
  const isWidgetInError = enabled && turnstileStatus === "error"
  const isSubmitDisabled =
    isLoading ||
    isVerifying ||
    isWidgetLoading ||
    isWidgetInError ||
    !acceptTerms

  const getButtonText = () => {
    if (isVerifying) return "Verifying..."
    if (isLoading) return "Creating account..."
    return "Create account"
  }

  return (
    <form
      className="space-y-4 overflow-hidden px-1"
      onSubmit={handleFormSubmit}
    >
      <div className="grid gap-2">
        <Label htmlFor="name">Full Name</Label>
        <Input
          required
          disabled={isLoading || isVerifying}
          id="name"
          placeholder="John Doe"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          required
          disabled={isLoading || isVerifying}
          id="email"
          placeholder="m@example.com"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input
            required
            className="pr-10"
            disabled={isLoading || isVerifying}
            id="password"
            minLength={8}
            placeholder="Create a password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button
            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
            disabled={isLoading || isVerifying}
            size="icon"
            type="button"
            variant="ghost"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? (
              <EyeOffIcon className="size-4 text-muted-foreground" />
            ) : (
              <EyeIcon className="size-4 text-muted-foreground" />
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Use 8+ characters with a mix of letters, numbers & symbols
        </p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="confirmPassword">Confirm Password</Label>
        <div className="relative">
          <Input
            required
            className="pr-10"
            disabled={isLoading || isVerifying}
            id="confirmPassword"
            placeholder="Confirm your password"
            type={showConfirmPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <Button
            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
            disabled={isLoading || isVerifying}
            size="icon"
            type="button"
            variant="ghost"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? (
              <EyeOffIcon className="size-4 text-muted-foreground" />
            ) : (
              <EyeIcon className="size-4 text-muted-foreground" />
            )}
          </Button>
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {/* Terms and Conditions Checkbox */}
      <div className="flex items-start space-x-2">
        <Checkbox
          checked={acceptTerms}
          className="mt-0.5"
          disabled={isLoading || isVerifying}
          id="acceptTerms"
          onCheckedChange={(checked) => setAcceptTerms(checked === true)}
        />
        <Label
          className="cursor-pointer text-sm leading-5"
          htmlFor="acceptTerms"
        >
          I agree to the{" "}
          <a
            className="text-orange-600 underline hover:text-orange-700"
            href={`${getMarketingUrl()}/${locale}/legal/terms-of-service`}
            rel="noopener noreferrer"
            target="_blank"
          >
            Terms of Service
          </a>{" "}
          and{" "}
          <a
            className="text-orange-600 underline hover:text-orange-700"
            href={`${getMarketingUrl()}/${locale}/legal/privacy-policy`}
            rel="noopener noreferrer"
            target="_blank"
          >
            Privacy Policy
          </a>
        </Label>
      </div>

      {turnstileWidget}

      <Button
        className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-100"
        disabled={isSubmitDisabled}
        isLoading={isLoading || isVerifying}
        type="submit"
      >
        {getButtonText()}
      </Button>
    </form>
  )
}
