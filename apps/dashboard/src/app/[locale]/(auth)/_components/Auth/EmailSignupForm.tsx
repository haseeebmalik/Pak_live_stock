"use client"

import { useRef, useState } from "react"

import { Button } from "@package/ui/button"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import { EyeIcon, EyeOffIcon } from "lucide-react"

import type { TurnstileStatus } from "@/hooks/useTurnstile"

import { TurnstileWidget } from "@/components/Security/Turnstile/TurnstileWidget"
import { isTurnstileEnabled } from "@/lib/turnstile.client"

type EmailSignupFormProps = {
  email: string
  setEmail: (email: string) => void
  onSubmit: (signUpData: {
    email: string
    password: string
    name: string
    turnstileToken?: string
  }) => Promise<void>
}

export function EmailSignupForm({
  email,
  setEmail,
  onSubmit,
}: EmailSignupFormProps) {
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [name, setName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [turnstileStatus, setTurnstileStatus] =
    useState<TurnstileStatus>("idle")

  const executeTurnstile = useRef<() => void>()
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

    setIsLoading(true)
    setError(null)
    try {
      await onSubmit({
        email,
        password,
        name,
        turnstileToken: token,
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
    isLoading || isVerifying || isWidgetLoading || isWidgetInError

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

      {enabled && (
        <div className="w-full">
          <TurnstileWidget
            className="w-full pt-2"
            execute={executeTurnstile}
            onStatusChange={setTurnstileStatus}
            onToken={async (token) => await handleSubmit(token)}
          />
        </div>
      )}

      <Button
        className="w-full bg-orange-600 text-white hover:bg-orange-700"
        disabled={isSubmitDisabled}
        isLoading={isLoading || isVerifying}
        type="submit"
      >
        {getButtonText()}
      </Button>
    </form>
  )
}
