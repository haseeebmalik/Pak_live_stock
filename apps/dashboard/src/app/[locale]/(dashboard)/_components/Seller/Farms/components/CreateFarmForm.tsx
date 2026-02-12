/* eslint-disable import/order, sort-imports, max-lines, react/jsx-sort-props */
/* eslint-disable react/jsx-max-depth */
"use client"

import { useEffect, useId, useRef, useState } from "react"

import { Button } from "@package/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@package/ui/card"
import { Form } from "@package/ui/form"
import { Input } from "@package/ui/input"
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@package/ui/select"

import type { FarmFormData } from "@/hooks/useFarmForm"
import type { TurnstileStatus } from "@/hooks/useTurnstile"

import { PhoneUpdateDialog } from "@/components/PhoneUpdateDialog/PhoneUpdateDialog"
import { TurnstileWidget } from "@/components/Security/Turnstile/TurnstileWidget"
import { useAuth } from "@/hooks/useAuth"
import { useFarmForm } from "@/hooks/useFarmForm"
import { formatPhoneForDisplay, parsePhoneNumber } from "@/lib/phoneUtils"
import { isTurnstileEnabled } from "@/lib/turnstile.client"

import { Feather } from "lucide-react"
import { useTranslation } from "react-i18next"

import { FarmAddressPolicy } from "./FarmAddressPolicy"
import { FarmGoogleMapsLocation } from "./FarmGoogleMapsLocation"
import { FarmLocationSelector } from "./FarmLocationSelector"

interface CreateFarmFormProps {
  onBack: () => void
  onSuccess?: (farmId: string) => void
}

export function CreateFarmForm({ onBack }: CreateFarmFormProps): JSX.Element {
  const { t } = useTranslation("createFarm")
  const { user, userQuery } = useAuth()
  const farmNameId = useId()
  const [mounted, setMounted] = useState(false)
  const [isPhoneDialogOpen, setIsPhoneDialogOpen] = useState(false)

  // Defer translated content until after mount to avoid server/client locale mismatch (hydration)
  useEffect(() => {
    setMounted(true)
  }, [])
  // const farmTypeId = useId()
  const {
    form,
    loading,
    watchedProvince,
    watchedDistrict,
    watchedTehsil,
    watchedAddress,
    // handleFarmTypeChange,
    handleProvinceChange,
    handleDistrictChange,
    handleTehsilChange,
    handleAddressChange,
    handleFormSubmit,
  } = useFarmForm()

  // Sync form's ownerPhone with user's phone when it changes
  // Watch userQuery.data?.phone specifically to catch updates after refetch
  useEffect(() => {
    const currentPhone = userQuery.data?.phone
    if (currentPhone) {
      const currentFormPhone = form.getValues("ownerPhone")
      // Only update if the phone has actually changed to avoid unnecessary updates
      if (currentFormPhone !== currentPhone) {
        form.setValue("ownerPhone", currentPhone, {
          shouldValidate: false, // Don't trigger validation on sync
          shouldDirty: false, // Don't mark as dirty when syncing
        })
        // Clear any validation errors when phone is updated
        form.clearErrors("ownerPhone")
      }
    }
  }, [userQuery.data?.phone, form])

  // Turnstile state management
  const enabled = isTurnstileEnabled()
  const executeRef = useRef<() => void>()
  const [turnstileStatus, setTurnstileStatus] =
    useState<TurnstileStatus>("idle")
  const [isVerifying, setIsVerifying] = useState(false)
  // const [, setTurnstileToken] = useState<string | null>(null)

  // Handle Turnstile token - directly submit form with token
  const handleTurnstileToken = async (token: string) => {
    // setTurnstileToken(token)
    setIsVerifying(false)
    // Get current form data and submit with token
    const formData = form.getValues()
    await handleFormSubmit({ ...formData, "cf-turnstile-response": token })
  }

  // Handle Turnstile status change
  const handleTurnstileStatusChange = (status: TurnstileStatus) => {
    setTurnstileStatus(status)
    if (status === "verifying") {
      setIsVerifying(true)
    }
  }

  // Handle form submission with Turnstile
  const handleSubmit = async (data: FarmFormData) => {
    if (enabled) {
      // If Turnstile is enabled, trigger verification
      setIsVerifying(true)
      executeRef.current?.()
      return
    }

    // Submit without Turnstile
    await handleFormSubmit(data)
  }

  // Helper function to render button content
  const renderButtonContent = () => {
    if (loading) {
      return (
        <div className="flex items-center gap-2">
          <svg className="size-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              fill="currentColor"
            />
          </svg>
          {t("actions.creatingFarm")}
        </div>
      )
    }

    if (isVerifying) {
      return (
        <div className="flex items-center gap-2">
          <svg className="size-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              fill="currentColor"
            />
          </svg>
          {t("actions.verifying")}
        </div>
      )
    }

    return (
      <div className="flex items-center gap-2">
        <svg
          className="size-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            d="M12 6v6m0 0v6m0-6h6m-6 0H6"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
          />
        </svg>
        {t("actions.createFarm")}
      </div>
    )
  }

  // Format phone number for display using shared phone utils (same as profile)
  const getDisplayPhoneNumber = (phone: string | null | undefined) => {
    if (!phone) return ""
    const { countryCode, phoneNumber } = parsePhoneNumber(phone)
    return formatPhoneForDisplay(countryCode, phoneNumber)
  }

  const phoneHelpText =
    user?.phone && parsePhoneNumber(user.phone).countryCode === "+92"
      ? t("contact.phoneHelpPakistan")
      : ""

  // Avoid hydration mismatch: server and initial client render same placeholder (no i18n)
  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50/30">
        <div className="container mx-auto space-y-8 p-4">
          <div className="relative overflow-hidden rounded-2xl bg-orange-600 p-4 text-white shadow-2xl sm:p-6 lg:p-8">
            <div className="relative mb-4 sm:mb-6">
              <Button
                className="border-white/20 bg-white/10 text-sm text-white backdrop-blur-sm hover:bg-white/20 hover:text-white sm:text-base"
                variant="outline"
                onClick={onBack}
              >
                <svg
                  className="mr-2 size-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                  />
                </svg>
                <span aria-hidden className="invisible" />
              </Button>
            </div>
            <div className="relative h-24 animate-pulse rounded bg-white/10" />
          </div>
          <div className="h-64 animate-pulse rounded-2xl bg-white/80" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50/30">
      <div className="container mx-auto space-y-8 p-4">
        {/* Attractive Header */}
        <div className="relative overflow-hidden rounded-2xl bg-orange-600 p-4 text-white shadow-2xl sm:p-6 lg:p-8">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />

          <div className="relative mb-4 sm:mb-6">
            <Button
              className="border-white/20 bg-white/10 text-sm text-white backdrop-blur-sm hover:bg-white/20 hover:text-white sm:text-base"
              variant="outline"
              onClick={onBack}
            >
              <svg
                className="mr-2 size-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
              <span className="hidden sm:inline">{t("header.back")}</span>
              <span className="sm:hidden">{t("header.back")}</span>
            </Button>
          </div>

          <div className="relative space-y-3 sm:space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm sm:size-12">
                  <svg
                    className="size-5 text-white sm:size-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                    />
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                    {t("header.title")}
                  </h1>
                  <p className="text-lg font-medium text-orange-100 sm:text-xl">
                    {t("header.subtitle")}
                  </p>
                </div>
              </div>
            </div>

            <p className="max-w-2xl text-base text-orange-100/90 sm:text-lg">
              {t("header.intro")}
            </p>
          </div>
        </div>

        <Card className="border-0 bg-gradient-to-br from-white to-gray-50 shadow-xl">
          <CardHeader className="border-b border-gray-100 bg-gradient-to-r from-orange-50 to-orange-100">
            <CardTitle className="flex items-center gap-3 text-2xl font-semibold text-gray-900">
              <div className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-r from-orange-500 to-orange-600">
                <svg
                  className="size-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                  />
                </svg>
              </div>
              {t("card.title")}
            </CardTitle>
            <CardDescription className="text-gray-600">
              {t("card.description")}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <Form {...form}>
              <form
                className="space-y-8"
                onSubmit={form.handleSubmit(handleSubmit)}
              >
                {/* Farm Name */}
                <div className="space-y-2">
                  <label
                    className="flex items-center gap-2 text-sm font-semibold text-gray-700"
                    htmlFor={farmNameId}
                  >
                    <svg
                      className="size-4 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                      />
                    </svg>
                    {t("form.farmName")}
                  </label>
                  <Input
                    className="h-12 border-gray-300 text-base focus:border-green-500 focus:ring-green-500"
                    id={farmNameId}
                    placeholder={t("form.farmNamePlaceholder")}
                    {...form.register("name")}
                  />
                  {form.formState.errors.name && (
                    <p className="text-sm text-red-600">
                      {form.formState.errors.name.message}
                    </p>
                  )}
                </div>

                {/* Notice: Only Chicken Farms Supported */}
                <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
                  <div className="flex items-start gap-3">
                    <svg
                      className="mt-0.5 size-5 shrink-0 text-orange-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                      />
                    </svg>
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold text-orange-900">
                        {t("form.chickenOnlyNotice")}
                      </h4>
                    </div>
                  </div>
                </div>

                {/* Farm Type - Commented out for MVP (defaulting to CHICKEN) */}
                {/* TODO: Uncomment when ready to support multiple product types */}
                {/* <div className="space-y-2">
                  <label
                    className="flex items-center gap-2 text-sm font-semibold text-gray-700"
                    htmlFor={farmTypeId}
                  >
                    <svg
                      className="size-4 text-blue-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                      />
                    </svg>
                    Farm Type
                  </label>
                  <Select
                    defaultValue={form.watch("type")}
                    onValueChange={handleFarmTypeChange}
                  >
                    <SelectTrigger
                      className="h-12 border-gray-300 text-base focus:border-blue-500 focus:ring-blue-500"
                      id={farmTypeId}
                    >
                      <SelectValue placeholder="Select your farm type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CHICKEN">Chicken Farm</SelectItem>
                      <SelectItem value="EGG">Egg Farm</SelectItem>
                      <SelectItem value="MILK">Milk Farm</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.type && (
                    <p className="text-sm text-red-600">
                      {form.formState.errors.type.message}
                    </p>
                  )}
                </div> */}

                {/* Farm Location Details */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                  {/* Location Fields Section - Left side, takes 2 columns on large screens */}
                  <div className="space-y-4 lg:col-span-2">
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold">
                        {t("location.title")}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {t("location.description")}
                      </p>
                    </div>
                    <FarmLocationSelector
                      control={form.control}
                      district={watchedDistrict}
                      province={watchedProvince}
                      tehsil={watchedTehsil}
                      onDistrictChange={handleDistrictChange}
                      onProvinceChange={handleProvinceChange}
                      onTehsilChange={handleTehsilChange}
                      translationNs="createFarm"
                    />
                  </div>

                  {/* Farm Address Policy - Right side, takes 1 column on large screens */}
                  <div className="space-y-4">
                    <FarmAddressPolicy />
                  </div>
                </div>

                {/* Google Maps Location */}
                <FarmGoogleMapsLocation
                  control={form.control}
                  farmAddress={watchedAddress}
                  farmDistrict={watchedDistrict}
                  farmProvince={watchedProvince}
                  farmTehsil={watchedTehsil}
                  onAddressChange={handleAddressChange}
                  onFormTrigger={() => form.trigger("location")}
                  translationNs="createFarm"
                />

                {/* Create flock card - selling capacity is set via flocks after farm creation */}
                <div className="rounded-lg border border-amber-200/50 bg-gradient-to-br from-amber-50 to-orange-50 p-6 shadow-sm">
                  <div className="flex items-start gap-4">
                    <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
                      <Feather className="size-7" aria-hidden />
                    </div>
                    <div className="min-w-0 flex-1 space-y-2">
                      <h3 className="text-lg font-semibold text-slate-900">
                        {t("capacity.createFlockCardTitle")}
                      </h3>
                      <p className="text-sm text-slate-600">
                        {t("capacity.createFlockCardDescription")}
                      </p>
                      <p className="text-sm text-amber-800">
                        {t("capacity.createFlockCardHint")}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Contact Information Section */}
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {t("contact.title")}
                    </h3>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">
                          {t("contact.phoneNumber")}
                        </span>
                        <div className="flex items-center gap-2">
                          {user?.phone ? (
                            <div className="flex items-center gap-2">
                              <div className="flex items-center gap-1">
                                <svg
                                  className="size-3 text-green-600"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                  />
                                </svg>
                                <span className="text-sm font-medium text-gray-900">
                                  {getDisplayPhoneNumber(user.phone)}
                                </span>
                              </div>
                              <Button
                                className="size-6 p-0 text-green-600 hover:text-green-700"
                                size="sm"
                                title={t("contact.updatePhone")}
                                type="button"
                                variant="ghost"
                                onClick={(e) => {
                                  e.preventDefault()
                                  e.stopPropagation()
                                  setIsPhoneDialogOpen(true)
                                }}
                              >
                                <svg
                                  className="size-3"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                  />
                                </svg>
                              </Button>
                            </div>
                          ) : (
                            <Button
                              className="h-6 px-2 text-xs text-green-600 hover:text-green-700"
                              size="sm"
                              type="button"
                              variant="ghost"
                              onClick={(e) => {
                                e.preventDefault()
                                e.stopPropagation()
                                setIsPhoneDialogOpen(true)
                              }}
                            >
                              <svg
                                className="mr-1 size-3"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                />
                              </svg>
                              {t("contact.addPhone")}
                            </Button>
                          )}
                        </div>
                      </div>
                      {form.formState.errors.ownerPhone && (
                        <div className="mt-1 text-xs text-red-600">
                          {form.formState.errors.ownerPhone.message}
                        </div>
                      )}
                      {phoneHelpText && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {phoneHelpText}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 rounded-md border border-blue-200 bg-blue-50 p-3 text-xs text-blue-700">
                    <p className="font-medium">💡 {t("contact.noteTitle")}</p>
                    <p>{t("contact.noteWhatsApp")}</p>
                  </div>
                </div>

                {/* Turnstile Widget */}
                {enabled && (
                  <div className="flex justify-center">
                    <TurnstileWidget
                      className="w-full max-w-md"
                      execute={executeRef}
                      onStatusChange={handleTurnstileStatusChange}
                      onToken={handleTurnstileToken}
                    />
                  </div>
                )}

                <div className="flex justify-center border-t border-gray-200 pt-8 sm:justify-end">
                  <Button
                    className="h-12 bg-gradient-to-r from-green-500 to-green-600 px-8 text-base font-medium text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-100"
                    type="submit"
                    disabled={
                      loading ||
                      isVerifying ||
                      (enabled && turnstileStatus === "error")
                    }
                  >
                    {renderButtonContent()}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        <PhoneUpdateDialog
          open={isPhoneDialogOpen}
          onOpenChange={setIsPhoneDialogOpen}
          onSuccess={(newPhone) => {
            // Update form immediately with the new phone number from the dialog
            if (newPhone) {
              form.setValue("ownerPhone", newPhone, {
                shouldValidate: true, // Validate the new phone number
              })
              // Clear any validation errors
              form.clearErrors("ownerPhone")
            }
            // Also refetch to ensure user data is in sync
            void userQuery.refetch()
          }}
        />
      </div>
    </div>
  )
}
