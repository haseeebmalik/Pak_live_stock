/* eslint-disable max-lines, @typescript-eslint/no-unnecessary-condition, react/jsx-max-depth*/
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
  CheckCircle,
  Copy,
  HelpCircle,
  Mail,
  MessageCircle,
  Phone,
  Send,
  X,
} from "lucide-react"
import { useForm } from "react-hook-form"
import { useTranslation } from "react-i18next"

import type { TurnstileStatus } from "@/hooks/useTurnstile"

import { CountryCodeSelector } from "@/components/CountryCodeSelector/CountryCodeSelector"
import { TurnstileWidget } from "@/components/Security/TurnstileWidget"
import { defaultCountryCode } from "@/lib/countryCodes"
import {
  getPhoneHelpText,
  getPhonePlaceholder,
  validatePhoneNumber,
} from "@/lib/phoneUtils"
import { isTurnstileEnabled } from "@/lib/turnstile.client"

const quickResponses = [
  { id: "general", icon: HelpCircle },
  { id: "technical", icon: Phone },
  { id: "payments", icon: Mail },
  { id: "partnership", icon: MessageCircle },
]

export function SupportChatbot() {
  const { t } = useTranslation("contact")

  // Helper function to translate validation error messages
  const translateError = (
    errorMessage: string | undefined
  ): string | undefined => {
    if (!errorMessage) return errorMessage

    const errorMap: Record<string, string> = {
      "Name is required": t("errors.nameRequired"),
      "Subject is required": t("errors.subjectRequired"),
      "Message is required": t("errors.messageRequired"),
      "Invalid email": t("errors.invalidEmail"),
      "Phone too short": t("errors.phoneTooShort"),
      "Phone too long": t("errors.phoneTooLong"),
      "Provide at least one contact: email or phone": t(
        "errors.contactRequired"
      ),
    }

    return errorMap[errorMessage] || errorMessage
  }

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
        setError(errorData.error || t("failedToSubmit"))
      }
    } catch (e) {
      setError(t("networkError"))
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
    // Keep subject values in English for database consistency
    const subjects = {
      general: "General Question",
      technical: "Technical Support",
      payments: "Payments Inquiry",
      partnership: "Partnership Inquiry",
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
              {t("messageSent")}
            </h3>
            <p className="text-sm text-gray-600">{t("weWillGetBack")}</p>
          </div>
        </div>
      )
    }

    if (showQuickResponses) {
      return (
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="mb-2 text-lg font-semibold text-gray-900">
              {t("howCanWeHelp")}
            </h3>
            <p className="text-sm text-gray-600">{t("chooseCategory")}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {quickResponses.map((response) => {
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
                    {t(`quickResponses.${response.id}`)}
                  </span>
                </Button>
              )
            })}
          </div>

          <div className="mt-6 space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="space-y-3">
              <p className="text-sm font-semibold text-gray-900">
                {t("immediateAssistance")}
              </p>

              <div className="space-y-2 text-sm text-gray-700">
                <p className="flex flex-wrap items-center gap-2">
                  <span>
                    <span className="font-medium">{t("phone")}:</span>{" "}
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
                        <span>{t("copied")}</span>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </p>
                <p className="flex flex-wrap items-center gap-2">
                  <span>
                    <span className="font-medium">
                      {t("forCustomerQueries")}
                    </span>{" "}
                    <a
                      className="text-orange-600 hover:underline"
                      href="mailto:hi.vitofarms@gmail.com"
                    >
                      hi.vitofarms@gmail.com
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
                              "hi.vitofarms@gmail.com"
                            )
                          }
                          setCopiedField("email")
                          setTimeout(() => setCopiedField(null), 1500)
                        }}
                      >
                        <Copy className="size-3" />
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        <span>{t("copied")}</span>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </p>
              </div>

              <p className="text-sm text-gray-700">{t("ifNotAvailable")}</p>

              <div className="space-y-1 text-sm text-gray-700">
                <p className="font-medium">{t("customerServiceAvailable")}</p>
                <p>{t("fromTo")}</p>
                <p>{t("days")}</p>
              </div>

              <div className="pt-2 text-sm text-gray-700">
                <p className="font-medium">{t("headOfficeLocation")}</p>
                <p>{t("headOfficeAddress")}</p>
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
            <span className="hidden sm:inline">{t("back")}</span>
            <span className="sm:hidden">←</span>
          </Button>
          <h3 className="flex-1 px-2 text-center text-sm font-semibold text-gray-900 md:text-xs">
            {t("sendUsMessage")}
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
                {t("name")} *
              </label>
              <Input
                className="h-8 w-full rounded-lg text-xs md:h-8"
                id="name"
                placeholder={t("namePlaceholder")}
                type="text"
                {...register("name")}
              />
              {errors.name && (
                <p className="mt-1 text-[10px] text-red-600">
                  {translateError(errors.name.message)}
                </p>
              )}
            </div>

            <div>
              <span className="mb-1 block text-xs font-medium text-gray-700">
                {t("preferredContact")}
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
                  <span>{t("email")}</span>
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
                  <span>{t("phoneLabel")}</span>
                </label>
              </div>
            </div>

            {contactMethod === "phone" ? (
              <div>
                <label
                  className="mb-0.5 block text-xs font-medium text-gray-700"
                  htmlFor="phone"
                >
                  {t("phoneLabel")}*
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
                            validation.errorMessage || "Invalid phone number"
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
                        {translateError(errors.phone.message)}
                      </p>
                    )}
                    {getPhoneHelpText(countryCode) && (
                      <p className="mt-1 text-[10px] text-gray-500">
                        {getPhoneHelpText(countryCode)}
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
                  {t("email")}*
                </label>
                <Input
                  className="h-8 w-full rounded-lg text-xs md:h-8"
                  id="email"
                  placeholder={t("emailPlaceholder")}
                  type="email"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="mt-1 text-[10px] text-red-600">
                    {translateError(errors.email.message)}
                  </p>
                )}
              </div>
            )}

            <div>
              <label
                className="mb-0.5 block text-xs font-medium text-gray-700"
                htmlFor="subject"
              >
                {t("subject")} *
              </label>
              <Input
                className="h-8 w-full rounded-lg text-xs md:h-8"
                id="subject"
                placeholder={t("subjectPlaceholder")}
                type="text"
                {...register("subject")}
              />
              {errors.subject && (
                <p className="mt-1 text-[10px] text-red-600">
                  {translateError(errors.subject.message)}
                </p>
              )}
            </div>

            <div>
              <label
                className="mb-0.5 block text-xs font-medium text-gray-700"
                htmlFor="message"
              >
                {t("message")} *
              </label>
              <Textarea
                className="w-full resize-none rounded-lg text-xs md:min-h-[60px]"
                id="message"
                placeholder={t("messagePlaceholder")}
                rows={2}
                {...register("message")}
              />
              {errors.message && (
                <p className="mt-1 text-[10px] text-red-600">
                  {translateError(errors.message.message)}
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
                <span className="text-xs">{t("sending")}</span>
              </>
            ) : (
              <>
                <Send className="mr-1 size-3" />
                <span className="text-xs">{t("sendMessage")}</span>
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
        aria-label={t("openSupportChat")}
        className="fixed bottom-4 right-4 z-50 flex size-12 items-center justify-center rounded-full bg-orange-600 text-white shadow-lg transition-all duration-300 hover:scale-110 hover:bg-orange-700 hover:shadow-xl sm:bottom-6 sm:right-6 sm:size-14"
        onClick={toggleChatbot}
      >
        {isOpen ? (
          <X className="size-5 sm:size-6" />
        ) : (
          <MessageCircle className="size-5 sm:size-6" />
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4">
          <div
            aria-label={t("closeSupportChat")}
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
                  {t("supportCenter")}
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
                {t("howCanWeHelpToday")}
              </p>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 pt-6 sm:p-6 sm:pt-8 md:p-4">
              {renderChatContent()}
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}
