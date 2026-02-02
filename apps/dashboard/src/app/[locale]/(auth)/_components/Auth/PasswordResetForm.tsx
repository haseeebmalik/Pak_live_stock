/*eslint-disable import/order */
"use client"

import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@package/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@package/ui/card"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import { ArrowLeft, EyeIcon, EyeOffIcon } from "lucide-react"
import Link from "next/link"

import type { TurnstileStatus } from "@/hooks/useTurnstile"

import { useLocale } from "@/hooks/useLocale"
import { TurnstileWidget } from "@/components/Security/Turnstile/TurnstileWidget"
import { isTurnstileEnabled } from "@/lib/turnstile.client"

type PasswordResetRequestProps = {
  onSubmit: (email: string, turnstileToken?: string) => Promise<void>
}

export function PasswordResetRequest({ onSubmit }: PasswordResetRequestProps) {
  const [email, setEmail] = useState("")
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [turnstileStatus, setTurnstileStatus] =
    useState<TurnstileStatus>("idle")
  const { t } = useTranslation("auth")
  const { locale } = useLocale()

  const executeTurnstile = useRef<() => void>()
  const enabled = isTurnstileEnabled()

  const handleSubmit = async (token?: string) => {
    setIsLoading(true)
    setError(null)
    try {
      await onSubmit(email, token)
      setSuccess(true)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : t("errors.unexpectedError"))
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
    if (isVerifying) return t("buttons.verifying")
    if (isLoading) return t("buttons.sending")
    return t("buttons.sendResetLink")
  }

  return (
    <Card className="w-full overflow-hidden">
      <CardHeader>
        <CardTitle className="text-2xl">
          {t("headings.resetPassword")}
        </CardTitle>
        <CardDescription>
          {t("headings.resetPasswordDescription")}
        </CardDescription>
      </CardHeader>
      <CardContent className="overflow-hidden px-4 sm:px-6">
        {success ? (
          <div className="space-y-4">
            <div className="rounded-md bg-green-50 p-4">
              <div className="flex">
                <div className="shrink-0">
                  <svg
                    className="size-5 text-green-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      clipRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      fillRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-green-800">
                    {t("success.resetLinkSent")}
                  </p>
                </div>
              </div>
            </div>
            <Button
              asChild
              className="w-full bg-orange-600 text-white hover:bg-orange-700"
            >
              <Link href={`/${locale}/signin`}>
                {t("buttons.returnToSignIn")}
              </Link>
            </Button>
          </div>
        ) : (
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
        )}
      </CardContent>
      <CardFooter className="flex justify-center border-t p-4">
        <Link
          className="flex items-center text-sm text-muted-foreground hover:text-primary"
          href={`/${locale}/signin`}
        >
          <ArrowLeft className="mr-2 size-4" />
          {t("buttons.backToSignIn")}
        </Link>
      </CardFooter>
    </Card>
  )
}

type PasswordResetVerifyProps = {
  token: string
  onSubmit: (
    password: string,
    token: string,
    turnstileToken?: string
  ) => Promise<void>
}

export function PasswordResetVerify({
  token,
  onSubmit,
}: PasswordResetVerifyProps) {
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [turnstileStatus, setTurnstileStatus] =
    useState<TurnstileStatus>("idle")

  const executeTurnstile = useRef<() => void>()
  const enabled = isTurnstileEnabled()

  const { t } = useTranslation("auth")
  const { locale } = useLocale()

  const handleSubmit = async (turnstileToken?: string) => {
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
      await onSubmit(password, token, turnstileToken)
      setSuccess(true)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : t("errors.unexpectedError"))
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
    if (isVerifying) return t("buttons.verifying")
    if (isLoading) return t("buttons.resetting")
    return t("buttons.resetPassword")
  }

  return (
    <Card className="w-full overflow-hidden">
      <CardHeader>
        <CardTitle className="text-2xl">
          {t("headings.resetYourPassword")}
        </CardTitle>
        <CardDescription>
          {t("headings.resetYourPasswordDescription")}
        </CardDescription>
      </CardHeader>
      <CardContent className="overflow-hidden px-4 sm:px-6">
        {success ? (
          <div className="space-y-4">
            <div className="rounded-md bg-green-50 p-4">
              <div className="flex">
                <div className="shrink-0">
                  <svg
                    className="size-5 text-green-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      clipRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      fillRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-green-800">
                    {t("success.passwordResetSuccess")}
                  </p>
                </div>
              </div>
            </div>
            <Button
              asChild
              className="w-full bg-orange-600 text-white hover:bg-orange-700"
            >
              <Link href={`/${locale}/signin`}>
                {t("buttons.signInWithNewPassword")}
              </Link>
            </Button>
          </div>
        ) : (
          <form
            className="space-y-4 overflow-hidden px-1"
            onSubmit={handleFormSubmit}
          >
            <div className="grid gap-2">
              <Label htmlFor="password">{t("labels.newPassword")}</Label>
              <div className="relative">
                <Input
                  required
                  className="pr-10"
                  disabled={isLoading || isVerifying}
                  id="password"
                  minLength={8}
                  placeholder={t("placeholders.createNewPassword")}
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
              <Label htmlFor="confirmPassword">
                {t("labels.confirmPassword")}
              </Label>
              <div className="relative">
                <Input
                  required
                  className="pr-10"
                  disabled={isLoading || isVerifying}
                  id="confirmPassword"
                  placeholder={t("placeholders.confirmNewPassword")}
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

            {error && (
              <div className="rounded-md bg-destructive/10 p-3">
                <p className="text-sm font-medium text-destructive">{error}</p>
              </div>
            )}

            {enabled && (
              <div className="w-full">
                <TurnstileWidget
                  className="mt-2 w-full"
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
        )}
      </CardContent>
    </Card>
  )
}
