/*eslint-disable import/order, react/jsx-sort-props*/
"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@package/ui/button"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import { EyeIcon, EyeOffIcon } from "lucide-react"
import Link from "next/link"

import type { TurnstileStatus } from "@/hooks/useTurnstile"

import { useLocale } from "@/hooks/useLocale"
import { isTurnstileEnabled } from "@/lib/turnstile.client"

type EmailPasswordFormProps = {
  isSignUp?: boolean
  email: string
  setEmail: (email: string) => void
  onSubmit: (
    email: string,
    password: string,
    token?: string
  ) => Promise<unknown>
  turnstileStatus: TurnstileStatus
  setTurnstileStatus: (status: TurnstileStatus) => void
  executeTurnstile: React.MutableRefObject<(() => void) | undefined>
  setPendingAction: (action: (token: string) => Promise<void>) => void
  turnstileWidget?: React.ReactNode
}

export function EmailPasswordForm({
  isSignUp = false,
  email,
  setEmail,
  onSubmit,
  turnstileStatus,
  // setTurnstileStatus,
  executeTurnstile,
  setPendingAction,
  turnstileWidget,
}: EmailPasswordFormProps) {
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const { t } = useTranslation("auth")
  const { locale } = useLocale()

  const enabled = isTurnstileEnabled()

  const handleSubmit = async (token?: string) => {
    setIsLoading(true)
    setError(null)
    try {
      await onSubmit(email, password, token)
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

  // This will be called by the shared widget when token is generated
  // The widget's onToken callback will call this

  const isVerifying = turnstileStatus === "verifying"
  const isWidgetLoading =
    enabled && (turnstileStatus === "loading" || turnstileStatus === "idle")
  const isWidgetInError = enabled && turnstileStatus === "error"
  const isSubmitDisabled =
    isLoading || isVerifying || isWidgetLoading || isWidgetInError

  const getButtonText = () => {
    if (isVerifying) return t("buttons.verifying")
    if (isLoading)
      return isSignUp ? t("buttons.signingUp") : t("buttons.signingIn")
    return isSignUp ? t("buttons.signUp") : t("buttons.signIn")
  }

  return (
    <form
      className="space-y-4 overflow-hidden px-1"
      onSubmit={handleFormSubmit}
    >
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
        <div className="flex items-center justify-between">
          <Label htmlFor="password">{t("labels.password")}</Label>
          {!isSignUp && (
            <Link
              className="text-sm text-muted-foreground hover:text-primary"
              href={`/${locale}/reset-password`}
            >
              {t("buttons.forgotPassword")}
            </Link>
          )}
        </div>
        <div className="relative">
          <Input
            required
            className="pr-10"
            disabled={isLoading || isVerifying}
            id="password"
            minLength={8}
            placeholder={
              isSignUp
                ? t("placeholders.createPassword")
                : t("placeholders.password")
            }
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
        {isSignUp && (
          <p className="text-xs text-muted-foreground">
            {t("hints.passwordMinLength")}
          </p>
        )}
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
