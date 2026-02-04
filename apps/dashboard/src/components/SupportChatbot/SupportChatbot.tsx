/* eslint-disable max-lines, react/jsx-sort-props, @typescript-eslint/no-unnecessary-condition, react/jsx-max-depth*/
"use client"

import { useEffect, useRef, useState } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Input } from "@package/ui/input"
import { Textarea } from "@package/ui/textarea"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@package/ui/tooltip"
import {
  type SupportTicketInput,
  supportTicketSchema,
} from "@package/validations"
import {
  Bot,
  CheckCircle,
  Copy,
  HelpCircle,
  Mail,
  MessageCircle,
  Phone,
  Send,
  X,
} from "lucide-react"
import { usePathname } from "next/navigation"
import { useForm } from "react-hook-form"
import { useTranslation } from "react-i18next"

import type { TurnstileStatus } from "@/hooks/useTurnstile"

import { CountryCodeSelector } from "@/app/[locale]/(dashboard)/profile/_components/CountryCodeSelector/CountryCodeSelector"
import { TurnstileWidget } from "@/components/Security/Turnstile/TurnstileWidget"
import { defaultCountryCode } from "@/lib/countryCodes"
import {
  getPhoneHelpText,
  getPhonePlaceholder,
  validatePhoneNumber,
} from "@/lib/phoneUtils"
import { isTurnstileEnabled } from "@/lib/turnstile.client"

const quickResponseConfig = [
  { id: "general", labelKey: "generalQuestion", icon: HelpCircle },
  { id: "technical", labelKey: "technicalSupport", icon: Phone },
  { id: "payments", labelKey: "paymentsInquiry", icon: Mail },
  { id: "partnership", labelKey: "partnership", icon: MessageCircle },
]

// Paths where Buy Now / Start Selling buttons are hidden — use lower position for the support icon
function useSupportIconLowerPosition(): boolean {
  const pathname = usePathname()
  if (!pathname) return false
  const isAuthPage =
    pathname.includes("/signin") ||
    pathname.includes("/signup") ||
    pathname.includes("/reset-password") ||
    pathname.includes("/verify-email") ||
    pathname.includes("/onboarding") ||
    pathname.includes("/ref/")
  const isCreateOrderPage = pathname.includes("/client/orders/new")
  return isAuthPage || isCreateOrderPage
}

export function SupportChatbot() {
  const { t } = useTranslation("dashboard")
  const useLowerPosition = useSupportIconLowerPosition()
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showQuickResponses, setShowQuickResponses] = useState(true)
  const [contactMethod, setContactMethod] = useState<"email" | "phone">("phone")
  const [countryCode, setCountryCode] = useState<string>(
    defaultCountryCode.phoneCode
  )
  const [phoneError, setPhoneError] = useState<string>("")
  const [copiedField, setCopiedField] = useState<"phone" | "email" | null>(null)

  // Turnstile integration
  const turnstileEnabled = isTurnstileEnabled()
  const [turnstileStatus, setTurnstileStatus] =
    useState<TurnstileStatus>("idle")
  const executeRef = useRef<(() => void) | undefined>()

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    getValues,
    watch,
    formState: { errors },
  } = useForm<SupportTicketInput>({
    resolver: zodResolver(supportTicketSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
      category: undefined,
    },
  })

  const watchedPhone = watch("phone")

  const submitForm = async (turnstileToken?: string) => {
    const formData = getValues()
    setIsLoading(true)
    setError(null)

    // Format phone number (without country code, as it's stored separately)
    let formattedPhone: string | undefined
    if (contactMethod === "phone" && formData.phone) {
      // Remove country code from phone number since we store it separately
      let cleanNumber = formData.phone.replace(/\D/g, "")
      if (formData.phone.startsWith(countryCode)) {
        cleanNumber = formData.phone.replace(countryCode, "")
      }
      // For Pakistan, remove leading zero for storage
      if (countryCode === "+92" && cleanNumber.startsWith("0")) {
        cleanNumber = cleanNumber.substring(1)
      }
      formattedPhone = cleanNumber
    }

    try {
      const response = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email:
            contactMethod === "email" && formData.email
              ? formData.email
              : undefined,
          phone:
            contactMethod === "phone" && formattedPhone
              ? formattedPhone
              : undefined,
          countryCode:
            contactMethod === "phone" && countryCode ? countryCode : undefined,
          subject: formData.subject,
          message: formData.message,
          category: formData.category,
          "cf-turnstile-response": turnstileToken,
        }),
      })

      if (response.ok) {
        setIsSubmitted(true)
        setTimeout(() => {
          setIsSubmitted(false)
          setIsOpen(false)
          reset({
            name: "",
            email: "",
            phone: "",
            subject: "",
            message: "",
            category: undefined,
          })
          setCountryCode(defaultCountryCode.phoneCode)
          setPhoneError("")
          setShowQuickResponses(true)
        }, 6000)
      } else {
        const errorData = await response.json()
        setError(errorData.error || t("supportModal.failedToSubmit"))
      }
    } catch (e) {
      setError(t("supportModal.networkError"))
    } finally {
      setIsLoading(false)
    }
  }

  const onSubmit = async () => {
    if (turnstileEnabled) {
      // Trigger Turnstile verification
      executeRef.current?.()
    } else {
      // Submit directly if Turnstile is disabled
      await submitForm()
    }
  }

  const handleQuickResponse = (type: string) => {
    const subjects: Record<string, string> = {
      general: t("supportModal.generalQuestion"),
      technical: t("supportModal.technicalSupport"),
      payments: t("supportModal.paymentsInquiry"),
      partnership: t("supportModal.partnershipInquiry"),
    }
    const categories = {
      general: "GENERAL" as const,
      technical: "TECHNICAL" as const,
      payments: "PAYMENTS" as const,
      partnership: "PARTNERSHIP" as const,
    }
    setValue("subject", subjects[type as keyof typeof subjects])
    setValue("category", categories[type as keyof typeof categories])
    setShowQuickResponses(false)
  }

  const toggleChatbot = () => {
    setIsOpen(!isOpen)
    if (isOpen) {
      setIsSubmitted(false)
      setShowQuickResponses(true)
      setError(null)
    }
  }

  useEffect(() => {
    const handleOpenFromFooter = () => {
      setIsOpen(true)
      setIsSubmitted(false)
      setShowQuickResponses(true)
      setError(null)
    }

    if (typeof window !== "undefined") {
      window.addEventListener("open-support-chat", handleOpenFromFooter)
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("open-support-chat", handleOpenFromFooter)
      }
    }
  }, [])

  const renderChatContent = () => {
    if (isSubmitted) {
      return (
        <div className="flex flex-col items-center justify-center space-y-4 py-8">
          <CheckCircle className="size-12 text-green-500" />
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900">
              {t("supportModal.messageSent")}
            </h3>
            <p className="text-sm text-gray-600">
              {t("supportModal.weWillGetBack")}
            </p>
          </div>
        </div>
      )
    }

    if (showQuickResponses) {
      return (
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="mb-2 text-lg font-semibold text-gray-900">
              {t("supportModal.howCanWeHelp")}
            </h3>
            <p className="text-sm text-gray-600">
              {t("supportModal.chooseCategory")}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {quickResponseConfig.map((response) => {
              const IconComponent = response.icon
              return (
                <Button
                  key={response.id}
                  className="flex h-auto flex-col items-center space-y-1 rounded-lg py-3 hover:border-orange-300 hover:bg-orange-50 sm:space-y-2 sm:py-4"
                  variant="outline"
                  onClick={() => handleQuickResponse(response.id)}
                >
                  <IconComponent className="size-4 sm:size-5" />
                  <span className="text-center text-sm font-medium leading-tight">
                    {t(`supportModal.${response.labelKey}`)}
                  </span>
                </Button>
              )
            })}
          </div>

          <div className="mt-6 space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="space-y-3">
              <p className="text-sm font-semibold text-gray-900">
                {t("supportModal.immediateAssistance")}
              </p>

              <div className="space-y-2 text-sm text-gray-700">
                <p className="flex flex-wrap items-center gap-2">
                  <span>
                    <span className="font-medium">
                      {t("supportModal.phone")}
                    </span>{" "}
                    03156736069
                  </span>
                  <TooltipProvider>
                    <Tooltip open={copiedField === "phone"}>
                      <TooltipTrigger
                        className="inline-flex items-center justify-center rounded-full border border-gray-200 bg-white p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                        onClick={() => {
                          if (
                            typeof navigator !== "undefined" &&
                            navigator.clipboard
                          ) {
                            void navigator.clipboard.writeText("03156736069")
                          }
                          setCopiedField("phone")
                          setTimeout(() => setCopiedField(null), 1500)
                        }}
                      >
                        <Copy className="size-3" />
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        <span>{t("supportModal.copied")}</span>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </p>
                <p className="flex flex-wrap items-center gap-2">
                  <span>
                    <span className="font-medium">
                      {t("supportModal.forCustomerQueries")}
                    </span>{" "}
                    <a
                      className="text-orange-600 hover:underline"
                      href="mailto:hi@vitofarms.com"
                    >
                      hi@vitofarms.com
                    </a>
                  </span>
                  <TooltipProvider>
                    <Tooltip open={copiedField === "email"}>
                      <TooltipTrigger
                        className="inline-flex items-center justify-center rounded-full border border-gray-200 bg-white p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                        onClick={() => {
                          if (
                            typeof navigator !== "undefined" &&
                            navigator.clipboard
                          ) {
                            void navigator.clipboard.writeText(
                              "hi@vitofarms.com"
                            )
                          }
                          setCopiedField("email")
                          setTimeout(() => setCopiedField(null), 1500)
                        }}
                      >
                        <Copy className="size-3" />
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        <span>{t("supportModal.copied")}</span>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </p>
              </div>

              <p className="text-sm text-gray-700">
                {t("supportModal.dropUsEmail")}
              </p>

              <div className="space-y-1 text-sm text-gray-700">
                <p className="font-medium">{t("supportModal.teamAvailable")}</p>
                <p>{t("supportModal.hours")}</p>
                <p>{t("supportModal.days")}</p>
              </div>

              <div className="pt-2 text-sm text-gray-700">
                <p className="font-medium">{t("supportModal.headOffice")}</p>
                <p>{t("supportModal.headOfficeAddress")}</p>
              </div>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="space-y-4">
        <div className="mb-2 flex items-center justify-between md:mb-1">
          <Button
            className="h-7 shrink-0 rounded-lg px-2 text-xs text-gray-600 hover:text-gray-900"
            size="sm"
            variant="ghost"
            onClick={() => setShowQuickResponses(true)}
          >
            <span className="hidden sm:inline">{t("supportModal.back")}</span>
            <span className="sm:hidden">←</span>
          </Button>
          <h3 className="flex-1 px-2 text-center text-sm font-semibold text-gray-900 md:text-xs">
            {t("supportModal.sendUsMessage")}
          </h3>
          <div className="w-8 shrink-0 sm:w-16" />
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-1 md:space-y-2">
            <div>
              <label
                className="mb-0.5 block text-xs font-medium text-gray-700"
                htmlFor="name"
              >
                {t("supportModal.name")}
              </label>
              <Input
                className="h-8 w-full rounded-lg text-xs md:h-8"
                id="name"
                placeholder={t("supportModal.namePlaceholder")}
                type="text"
                {...register("name")}
              />
              {errors.name && (
                <p className="mt-1 text-[10px] text-red-600">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <span className="mb-1 block text-xs font-medium text-gray-700">
                {t("supportModal.preferredContact")}
              </span>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-xs text-gray-700">
                  <input
                    checked={contactMethod === "email"}
                    className="size-3"
                    name="contactMethod"
                    type="radio"
                    value="email"
                    onChange={() => {
                      setContactMethod("email")
                      setPhoneError("")
                      setValue("phone", "")
                    }}
                  />
                  <span>{t("supportModal.email")}</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-gray-700">
                  <input
                    checked={contactMethod === "phone"}
                    className="size-3"
                    name="contactMethod"
                    type="radio"
                    value="phone"
                    onChange={() => {
                      setContactMethod("phone")
                      setPhoneError("")
                      setValue("email", "")
                    }}
                  />
                  <span>{t("supportModal.phoneLabel")}</span>
                </label>
              </div>
            </div>

            {contactMethod === "phone" ? (
              <div>
                <label
                  className="mb-0.5 block text-xs font-medium text-gray-700"
                  htmlFor="phone"
                >
                  {t("supportModal.phoneRequired")}
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="w-full sm:w-auto sm:min-w-[140px]">
                    <CountryCodeSelector
                      value={countryCode}
                      onValueChange={(value) => {
                        setCountryCode(value)
                        setPhoneError("")
                        setValue("phone", "")
                      }}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Input
                      className="h-8 w-full rounded-lg text-xs md:h-8"
                      id="phone"
                      placeholder={getPhonePlaceholder(countryCode)}
                      type="tel"
                      value={watchedPhone || ""}
                      onChange={(e) => {
                        const value = e.target.value
                        setPhoneError("")
                        const validation = validatePhoneNumber(
                          countryCode,
                          value
                        )
                        if (!validation.isValid && value) {
                          setPhoneError(
                            validation.errorMessage ||
                              t("supportModal.invalidPhone")
                          )
                        }
                        setValue("phone", value, { shouldValidate: false })
                      }}
                    />
                    {phoneError && (
                      <p className="mt-1 text-[10px] text-red-600">
                        {phoneError}
                      </p>
                    )}
                    {errors.phone && (
                      <p className="mt-1 text-[10px] text-red-600">
                        {errors.phone.message as string}
                      </p>
                    )}
                    {getPhoneHelpText(countryCode, () =>
                      t("phoneHelpPakistan")
                    ) && (
                      <p className="mt-1 text-[10px] text-gray-500">
                        {getPhoneHelpText(countryCode, () =>
                          t("phoneHelpPakistan")
                        )}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label
                  className="mb-0.5 block text-xs font-medium text-gray-700"
                  htmlFor="email"
                >
                  {t("supportModal.emailRequired")}
                </label>
                <Input
                  className="h-8 w-full rounded-lg text-xs md:h-8"
                  id="email"
                  placeholder={t("supportModal.emailPlaceholder")}
                  type="email"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="mt-1 text-[10px] text-red-600">
                    {errors.email.message as string}
                  </p>
                )}
              </div>
            )}

            <div>
              <label
                className="mb-0.5 block text-xs font-medium text-gray-700"
                htmlFor="subject"
              >
                {t("supportModal.subject")}
              </label>
              <Input
                className="h-8 w-full rounded-lg text-xs md:h-8"
                id="subject"
                placeholder={t("supportModal.subjectPlaceholder")}
                type="text"
                {...register("subject")}
              />
              {errors.subject && (
                <p className="mt-1 text-[10px] text-red-600">
                  {errors.subject.message}
                </p>
              )}
            </div>

            <div>
              <label
                className="mb-0.5 block text-xs font-medium text-gray-700"
                htmlFor="message"
              >
                {t("supportModal.message")}
              </label>
              <Textarea
                className="w-full resize-none rounded-lg text-xs md:min-h-[60px]"
                id="message"
                placeholder={t("supportModal.messagePlaceholder")}
                rows={2}
                {...register("message")}
              />
              {errors.message && (
                <p className="mt-1 text-[10px] text-red-600">
                  {errors.message.message}
                </p>
              )}
            </div>
          </div>

          {turnstileEnabled && (
            <TurnstileWidget
              className="pt-2"
              execute={executeRef}
              onStatusChange={setTurnstileStatus}
              onToken={(token) => void submitForm(token)}
            />
          )}

          <Button
            className="mt-6 h-8 w-full rounded-lg bg-orange-600 hover:bg-orange-700 disabled:opacity-50 md:mt-8 md:h-8"
            disabled={isLoading || turnstileStatus === "verifying"}
            type="submit"
          >
            {isLoading ? (
              <>
                <div className="mr-1 size-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span className="text-xs">{t("supportModal.sending")}</span>
              </>
            ) : (
              <>
                <Send className="mr-1 size-3" />
                <span className="text-xs">{t("supportModal.sendMessage")}</span>
              </>
            )}
          </Button>
        </form>
      </div>
    )
  }

  return (
    <>
      <button
        aria-label={
          isOpen ? t("supportModal.closeChat") : t("supportModal.openChat")
        }
        className={`group fixed right-4 z-50 flex items-center justify-center rounded-full bg-transparent p-0 text-orange-600 transition-transform duration-300 hover:-translate-y-0.5 md:right-8 lg:right-10 xl:right-12 2xl:right-16 ${useLowerPosition ? "bottom-6 sm:right-6 sm:bottom-6" : "bottom-20 sm:bottom-24 sm:right-6"}`}
        onClick={toggleChatbot}
      >
        {/* Soft glow on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-14 w-14 rounded-full bg-orange-500/15 opacity-0 blur-sm transition-opacity duration-300 group-hover:opacity-100 sm:h-16 sm:w-16"
        />

        <span className="relative flex size-12 items-center justify-center rounded-full bg-white text-orange-600 shadow-lg ring-2 ring-orange-100 transition-shadow duration-300 group-hover:shadow-xl sm:size-14">
          {isOpen ? (
            <X className="size-5 sm:size-6" />
          ) : (
            <>
              <Bot className="size-6 sm:size-7" />
              <span className="absolute -right-0.5 -top-0.5 block size-2.5 rounded-full bg-emerald-500 ring-2 ring-white animate-pulse" />
            </>
          )}
        </span>

        {/* Desktop label that gently fades in on hover */}
        {!isOpen && (
          <span className="pointer-events-none absolute right-full mr-2 hidden translate-y-1 rounded-full bg-slate-900/90 px-3 py-1 text-xs font-medium text-white opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:inline">
            {t("supportModal.needHelp")}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4">
          <div
            aria-label={t("supportModal.closeChat")}
            className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            role="button"
            tabIndex={0}
            onClick={toggleChatbot}
            onKeyDown={(e) => e.key === "Enter" && toggleChatbot()}
          />
          <Card className="relative my-6 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl duration-300 animate-in slide-in-from-bottom-4 sm:my-8 sm:max-h-[85vh] sm:slide-in-from-right-4 md:max-w-xl lg:max-w-2xl xl:max-w-3xl">
            <CardHeader className="sticky top-0 z-10 rounded-t-xl bg-orange-600 py-3 text-white md:py-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold md:text-lg">
                  {t("supportModal.supportCenter")}
                </CardTitle>
                <Button
                  className="size-6 p-0 text-white hover:bg-white/20"
                  size="sm"
                  variant="ghost"
                  onClick={toggleChatbot}
                >
                  <X className="size-3" />
                </Button>
              </div>
              <p className="text-sm text-orange-100 md:text-sm">
                {t("supportModal.howCanWeHelpToday")}
              </p>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto bg-white p-4 pt-6 sm:p-6 sm:pt-8 md:p-4">
              {renderChatContent()}
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}
