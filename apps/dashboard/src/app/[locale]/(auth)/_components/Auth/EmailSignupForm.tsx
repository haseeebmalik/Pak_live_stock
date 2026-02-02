/*eslint-disable import/order, react/jsx-sort-props*/
"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@package/ui/button"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import { EyeIcon, EyeOffIcon } from "lucide-react"

import type { TurnstileStatus } from "@/hooks/useTurnstile"

// import { useLocale } from "@/hooks/useLocale"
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
  turnstileStatus: TurnstileStatus
  setTurnstileStatus: (status: TurnstileStatus) => void
  executeTurnstile: React.MutableRefObject<(() => void) | undefined>
  setPendingAction: (action: (token: string) => Promise<void>) => void
  turnstileWidget?: React.ReactNode
}

export function EmailSignupForm({
  email,
  setEmail,
  onSubmit,
  turnstileStatus,
  // setTurnstileStatus,
  executeTurnstile,
  setPendingAction,
  turnstileWidget,
}: EmailSignupFormProps) {
  // const { locale } = useLocale()
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [name, setName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const enabled = isTurnstileEnabled()

  const { t } = useTranslation("auth")

  const handleSubmit = async (token?: string) => {
    // Basic validation
    if (password !== confirmPassword) {
      setError(t("validation.passwordsDoNotMatch"))
      return
    }
    const passwordRegex = /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/
    if (!passwordRegex.test(password)) {
      setError(t("validation.passwordRequirements"))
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
      setError(e instanceof Error ? e.message : t("errors.unexpectedError"))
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
    isLoading || isVerifying || isWidgetLoading || isWidgetInError

  const getButtonText = () => {
    if (isVerifying) return t("buttons.verifying")
    if (isLoading) return t("buttons.creatingAccount")
    return t("buttons.createAccount")
  }

  return (
    <form
      className="space-y-4 overflow-hidden px-1"
      onSubmit={handleFormSubmit}
    >
      <div className="grid gap-2">
        <Label htmlFor="name">{t("labels.fullName")}</Label>
        <Input
          required
          disabled={isLoading || isVerifying}
          id="name"
          placeholder={t("placeholders.fullName")}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="email">{t("labels.email")}</Label>
        <Input
          required
          disabled={isLoading || isVerifying}
          id="email"
          placeholder={t("placeholders.email")}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="password">{t("labels.password")}</Label>
        <div className="relative">
          <Input
            required
            className="pr-10"
            disabled={isLoading || isVerifying}
            id="password"
            minLength={8}
            placeholder={t("placeholders.createPassword")}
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
          {t("hints.passwordRequirements")}
        </p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="confirmPassword">{t("labels.confirmPassword")}</Label>
        <div className="relative">
          <Input
            required
            className="pr-10"
            disabled={isLoading || isVerifying}
            id="confirmPassword"
            placeholder={t("placeholders.confirmPassword")}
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
