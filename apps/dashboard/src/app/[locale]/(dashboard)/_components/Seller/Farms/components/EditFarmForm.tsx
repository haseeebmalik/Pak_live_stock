/* eslint-disable import/order, sort-imports, react/jsx-sort-props, react/jsx-max-depth,  @typescript-eslint/no-unnecessary-condition, max-lines */
"use client"

import { useId, useRef, useState } from "react"
import { useTranslation } from "react-i18next"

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
import { AlertCircle, ArrowLeft, Save } from "lucide-react"

import type { TurnstileStatus } from "@/hooks/useTurnstile"

import { TurnstileWidget } from "@/components/Security/Turnstile/TurnstileWidget"
import { type EditFarmFormData, useEditFarmForm } from "@/hooks/useEditFarmForm"
import { isTurnstileEnabled } from "@/lib/turnstile.client"

import { AddressRestrictionAlert } from "./AddressRestrictionAlert"
import { FarmGoogleMapsLocation } from "./FarmGoogleMapsLocation"
import { FarmLocationSelector } from "./FarmLocationSelector"
import { FarmStatusToggle } from "./FarmStatusToggle"
import { ProductionCapacityFields } from "./ProductionCapacityFields"

interface EditFarmFormProps {
  farmId: string
  onBack: () => void
}

export function EditFarmForm({
  farmId,
  onBack,
}: EditFarmFormProps): JSX.Element {
  const { t } = useTranslation("editFarm")
  const [capacityDelta, setCapacityDelta] = useState<string>("")
  const farmNameId = useId()
  const {
    form,
    loading,
    initialLoading,
    error,
    farmType,
    addressRestriction,
    watchedProvince,
    watchedDistrict,
    watchedTehsil,
    watchedAddress,
    handleProvinceChange,
    handleDistrictChange,
    handleTehsilChange,
    handleFormSubmit,
  } = useEditFarmForm(farmId)

  // Turnstile state management
  const enabled = isTurnstileEnabled()
  const executeRef = useRef<() => void>()
  const [turnstileStatus, setTurnstileStatus] =
    useState<TurnstileStatus>("idle")
  const [isVerifying, setIsVerifying] = useState(false)

  // Handle Turnstile token - directly submit form with token
  const handleTurnstileToken = async (token: string) => {
    setIsVerifying(false)
    // Get current form data and submit with token
    const formData = form.getValues()
    const formDataWithCapacity: EditFarmFormData & {
      capacityAdjustment?: number
      capacityAdjustmentReason?: string
      "cf-turnstile-response": string
    } = { ...formData, "cf-turnstile-response": token }

    if (capacityDelta.trim() !== "") {
      const amount = Number(capacityDelta)
      if (Number.isFinite(amount)) {
        formDataWithCapacity.capacityAdjustment = amount
        formDataWithCapacity.capacityAdjustmentReason =
          "Capacity adjustment from Edit Farm form"
      }
    }

    await handleFormSubmit(formDataWithCapacity)
    // Clear capacity delta after submission
    setCapacityDelta("")
  }

  // Handle Turnstile status change
  const handleTurnstileStatusChange = (status: TurnstileStatus) => {
    setTurnstileStatus(status)
    if (status === "verifying") {
      setIsVerifying(true)
    }
  }

  // Handle form submission with Turnstile
  const handleSubmit = async (data: EditFarmFormData) => {
    // Prepare form data with capacity adjustment if provided
    const formDataWithCapacity: EditFarmFormData & {
      capacityAdjustment?: number
      capacityAdjustmentReason?: string
    } = { ...data }

    if (capacityDelta.trim() !== "") {
      const amount = Number(capacityDelta)
      if (Number.isFinite(amount)) {
        formDataWithCapacity.capacityAdjustment = amount
        formDataWithCapacity.capacityAdjustmentReason =
          "Capacity adjustment from Edit Farm form"
      }
    }

    if (enabled) {
      // If Turnstile is enabled, trigger verification
      // The actual submission will happen in handleTurnstileToken
      setIsVerifying(true)
      executeRef.current?.()
      return
    }

    // Submit without Turnstile (only when Turnstile is disabled)
    await handleFormSubmit(formDataWithCapacity)
    // Clear capacity delta after submission
    setCapacityDelta("")
  }

  if (initialLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <AlertCircle className="mx-auto mb-4 size-12 text-destructive" />
        <h3 className="mb-2 text-lg font-semibold">
          {t("error.failedToLoadTitle")}
        </h3>
        <p className="mb-4 text-muted-foreground">{error}</p>
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 size-4" />
          {t("header.back")}
        </Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50/30">
      <div className="container mx-auto space-y-8 p-4 pb-28">
        {/* Attractive Header */}
        <div className="relative overflow-hidden rounded-2xl bg-orange-600 p-4 text-white shadow-2xl sm:p-6 lg:p-8">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />

          <div className="relative mb-4 sm:mb-6">
            <div className="flex items-center justify-between">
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
              <div
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 backdrop-blur-sm ${
                  form.watch("farmStatus") === "ACTIVE"
                    ? "border-green-400/30 bg-green-500/20"
                    : "border-red-400/30 bg-red-500/20"
                }`}
              >
                <div
                  className={`size-2 rounded-full ${
                    form.watch("farmStatus") === "ACTIVE"
                      ? "bg-green-400"
                      : "bg-red-400"
                  }`}
                />
                <span
                  className={`text-sm font-medium ${
                    form.watch("farmStatus") === "ACTIVE"
                      ? "text-green-100"
                      : "text-red-100"
                  }`}
                >
                  {form.watch("farmStatus") === "ACTIVE"
                    ? t("status.ACTIVE")
                    : t("status.INACTIVE")}
                </span>
              </div>
            </div>
          </div>

          <div className="relative space-y-3 sm:space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm sm:size-12">
                <Save className="size-5 text-white sm:size-6" />
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                  {form.watch("name") || t("header.title")}
                </h1>
                <p className="text-lg font-medium text-orange-100 sm:text-xl">
                  {t("header.subtitle")}
                </p>
              </div>
            </div>
          </div>
        </div>

        <Card className="border-0 bg-gradient-to-br from-white to-gray-50 shadow-xl">
          <CardHeader className="border-b border-gray-100 bg-gradient-to-r from-orange-50 to-orange-100">
            <CardTitle className="flex items-center gap-3 text-2xl font-semibold text-gray-900">
              <div className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-r from-orange-500 to-orange-600">
                <Save className="size-6 text-white" />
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

                {/* Farm Status Toggle */}
                <FarmStatusToggle
                  control={form.control}
                  label={t("form.farmStatus")}
                  activeText={t("form.farmStatusActive")}
                  inactiveText={t("form.farmStatusInactive")}
                />

                {/* Farm Location Details */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                  {/* Location Fields Section - Left side, takes 2 columns on large screens */}
                  <div className="space-y-4 lg:col-span-2">
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold">
                        {t("form.locationTitle")}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {t("form.locationDescription")}
                      </p>
                    </div>
                    <FarmLocationSelector
                      control={form.control}
                      disabled={addressRestriction.isRestricted}
                      district={watchedDistrict}
                      province={watchedProvince}
                      tehsil={watchedTehsil}
                      translationNs="editFarm"
                      onDistrictChange={handleDistrictChange}
                      onProvinceChange={handleProvinceChange}
                      onTehsilChange={handleTehsilChange}
                    />
                  </div>

                  {/* Address Restriction Alert - Right side, takes 1 column on large screens */}
                  <div className="space-y-4">
                    <AddressRestrictionAlert
                      restriction={addressRestriction}
                      title={t("addressRestriction.title")}
                    />
                  </div>
                </div>

                {/* Google Maps Location */}
                <FarmGoogleMapsLocation
                  control={form.control}
                  disabled={addressRestriction.isRestricted}
                  farmAddress={watchedAddress}
                  farmDistrict={watchedDistrict}
                  farmProvince={watchedProvince}
                  farmTehsil={watchedTehsil}
                  translationNs="editFarm"
                  onFormTrigger={() => form.trigger("location")}
                  onAddressChange={(value) => {
                    form.setValue("location", value)
                  }}
                />

                {/* Capacity Fields - extracted to child component to reduce depth */}
                <ProductionCapacityFields
                  farmType={farmType}
                  form={form}
                  readOnly={true}
                  translationNs="editFarm"
                />

                {/* Capacity adjustment section */}
                <div className="mt-6 space-y-4 rounded-xl border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 p-6 shadow-sm">
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-base font-semibold text-gray-900 sm:text-lg">
                        {t("capacity.adjustTitle")}
                      </h3>
                      <p className="mt-1 text-sm text-gray-600">
                        {t("capacity.adjustDescription")}
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-gray-700">
                          {t("capacity.currentAvailableCapacity")}
                        </p>
                        <div className="flex items-center gap-2 rounded-lg bg-white px-4 py-3 text-base font-semibold text-gray-900 shadow-sm">
                          <span className="text-green-600">
                            {farmType === "CHICKEN"
                              ? form.watch("availableSellingCapacity")
                              : form.watch("availableDailyCapacity")}
                          </span>
                          <span className="text-sm font-normal text-gray-500">
                            {form.watch("capacityUnit")}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {t("capacity.adjustmentAmount")}
                        <div className="relative">
                          <Input
                            className="h-12 border-gray-300 text-base focus:border-green-500 focus:ring-green-500"
                            placeholder={t("capacity.adjustmentPlaceholder")}
                            step="1"
                            type="number"
                            value={capacityDelta}
                            onChange={(event) =>
                              setCapacityDelta(event.target.value)
                            }
                          />
                          {capacityDelta &&
                            Number.isFinite(Number(capacityDelta)) && (
                              <div className="mt-2 flex items-center gap-2 text-sm">
                                <span className="text-gray-600">
                                  {t("capacity.newCapacityWillBe")}
                                </span>
                                <span className="font-semibold text-green-700">
                                  {(() => {
                                    const current =
                                      farmType === "CHICKEN"
                                        ? (form.watch(
                                            "availableSellingCapacity"
                                          ) ?? 0)
                                        : (form.watch(
                                            "availableDailyCapacity"
                                          ) ?? 0)
                                    const delta = Number(capacityDelta) || 0
                                    return current + delta
                                  })()}{" "}
                                  {form.watch("capacityUnit")}
                                </span>
                              </div>
                            )}
                        </div>
                      </div>
                    </div>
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

                {/* Hidden submit button so Enter key still submits the form */}
                <button
                  aria-hidden="true"
                  className="hidden"
                  tabIndex={-1}
                  type="submit"
                />
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>

      {/* Sticky bottom action bar - always visible Update Farm button */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/90 backdrop-blur">
        <div className="container mx-auto flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-medium text-gray-600 sm:text-sm">
            {t("actions.reminder")}
          </p>
          <div className="flex justify-end">
            <Button
              className="h-11 bg-gradient-to-r from-green-500 to-green-600 px-6 text-sm font-medium text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-100 sm:h-12 sm:px-8 sm:text-base"
              disabled={
                loading ||
                isVerifying ||
                (enabled && turnstileStatus === "error")
              }
              onClick={form.handleSubmit(handleSubmit)}
            >
              {(() => {
                if (loading) {
                  return (
                    <div className="flex items-center gap-2">
                      <svg
                        className="size-4 animate-spin"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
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
                      {t("actions.updatingFarm")}
                    </div>
                  )
                }

                if (isVerifying) {
                  return (
                    <div className="flex items-center gap-2">
                      <svg
                        className="size-4 animate-spin"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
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
                    <Save className="size-4" />
                    {t("actions.updateFarm")}
                  </div>
                )
              })()}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
