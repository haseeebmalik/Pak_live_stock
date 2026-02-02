/* eslint-disable @typescript-eslint/no-unnecessary-condition, react/jsx-sort-props, import/order, react/no-unescaped-entities*/
"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"

import { FORM_TO_DB_PROVINCE_MAP } from "@package/utils"
import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@package/ui/form"
import { Label } from "@package/ui/label"
import { RadioGroup, RadioGroupItem } from "@package/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Separator } from "@package/ui/separator"
import { Popover, PopoverContent, PopoverTrigger } from "@package/ui/popover"
import {
  EGG_SIZE_WEIGHTS,
  formatProductDisplay,
  getSubtypesFor,
  getUnitFor,
} from "@package/utils"
import { Info } from "lucide-react"

import type { TurnstileStatus } from "@/hooks/useTurnstile"
import type { $Enums } from "@package/db"
import type { ChickenWeightRange, EggCategory, EggSize } from "@package/utils"
import type { OrderInput } from "@package/validations"
import type { Control } from "react-hook-form"

import { formatDate, formatTimeRange } from "@/lib/buyerStatusAndDateUtils"
import { formatLocationName } from "@/lib/sellerStatusAndDateUtils/dateUtils"

import { DeliveryDateAndTime } from "./DeliveryDateAndTime"
import { GoogleMapsLocation } from "./GoogleMapsLocation"
import { LocationSelector } from "./LocationSelector"
import { OrderSubmission } from "./OrderSubmission"
import { OrderSummary } from "./OrderSummary"
import { ProductSelection } from "./ProductSelection"
import { QuantitySelection } from "./QuantitySelection"
import { WeightRangeSelection } from "./WeightRangeSelection"

interface OrderFormProps {
  control: Control<OrderInput>
  watchedProductType: string
  watchedQuantity: string
  watchedDeliveryDate: Date | undefined
  watchedDeliveryTimeStart: string
  watchedDeliveryTimeEnd: string
  watchedDeliveryLocation: string
  watchedDeliveryProvince: string
  watchedDeliveryDistrict: string
  watchedDeliveryTehsil: string
  watchedHasOwnVehicle?: string
  isTimeSlotValid: boolean
  minQuantity: string
  onProductTypeChange: (value: $Enums.FarmType) => void
  onEggCategoryChange: (value: EggCategory) => void
  onWeightRangeChange: (range: ChickenWeightRange | undefined) => void
  onProvinceChange: (value: string) => void
  onDistrictChange: (value: string) => void
  onTehsilChange: (value: string) => void
  onTimeStartChange: (value: string) => void
  onTimeEndChange: (value: string) => void
  onAddressChange: (value: string) => void
  onFormTrigger: () => void
  onSizeChange: (value: EggSize) => void
  onSubtypeChange: (value: string) => void
  isFormSubmitted: boolean
  phoneNumberError?: string
  // OrderSubmission props
  enabled: boolean
  turnstileStatus: TurnstileStatus
  setTurnstileStatus: (status: TurnstileStatus) => void
  isVerifying: boolean
  isRedirecting: boolean
  executeTurnstile: React.MutableRefObject<(() => void) | undefined>
  isPending: boolean
  isSubmitting: boolean
  onSubmit: (data: OrderInput, turnstileToken?: string) => Promise<void>
  formData: OrderInput
  getButtonText: () => string
}

export function OrderForm({
  control,
  watchedProductType,
  watchedQuantity,
  watchedDeliveryDate,
  watchedDeliveryTimeStart,
  watchedDeliveryTimeEnd,
  watchedDeliveryLocation,
  watchedDeliveryProvince,
  watchedDeliveryDistrict,
  watchedDeliveryTehsil,
  watchedHasOwnVehicle,
  isTimeSlotValid,
  minQuantity,
  onProductTypeChange,
  onEggCategoryChange,
  onWeightRangeChange,
  onProvinceChange,
  onDistrictChange,
  onTehsilChange,
  onTimeStartChange,
  onTimeEndChange,
  onAddressChange,
  onFormTrigger,
  onSizeChange,
  onSubtypeChange,
  isFormSubmitted,
  phoneNumberError,
  // OrderSubmission props
  enabled,
  turnstileStatus,
  setTurnstileStatus,
  isVerifying,
  isRedirecting,
  executeTurnstile,
  isPending,
  isSubmitting,
  onSubmit,
  formData,
  getButtonText,
}: OrderFormProps) {
  const { t } = useTranslation("orderCreate")
  const unit = getUnitFor(watchedProductType as $Enums.FarmType)
  const [isTransportInfoOpen, setIsTransportInfoOpen] = useState(false)

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>{t("form.orderDetails")}</CardTitle>
          <Badge
            className="w-fit border-green-200 bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700"
            variant="secondary"
          >
            {t("form.cashOnDeliveryOnly")}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Product Selection */}
        <ProductSelection
          control={control}
          eggCategory={control._formValues.eggCategory}
          productType={watchedProductType as $Enums.FarmType}
          size={control._formValues.eggSize}
          subtype={control._formValues.productSubType}
          onEggCategoryChange={onEggCategoryChange}
          onProductTypeChange={onProductTypeChange}
          onSizeChange={onSizeChange}
          onSubtypeChange={onSubtypeChange}
        />

        {/* Subtype, Quantity, and Weight Range - Same line on large screens (for CHICKEN) */}
        {watchedProductType === "CHICKEN" ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Subtype Field - Extracted from ProductSelection for layout */}
            <FormField
              control={control}
              name="productSubType"
              render={({ field }) => (
                <FormItem data-field="productSubType">
                  <FormLabel>{t("form.subtype")}</FormLabel>
                  <FormControl>
                    <Select
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value)
                        onSubtypeChange(value)
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t("form.selectSubtype")} />
                      </SelectTrigger>
                      <SelectContent>
                        {getSubtypesFor(
                          watchedProductType as $Enums.FarmType
                        ).map((subtypeOption: string) => (
                          <SelectItem key={subtypeOption} value={subtypeOption}>
                            {t(`productSelection.subtypes.${subtypeOption}`, {
                              defaultValue: subtypeOption,
                            })}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Quantity Selection */}
            <QuantitySelection
              control={control}
              minQuantity={minQuantity}
              productType={watchedProductType as $Enums.FarmType}
              quantity={watchedQuantity}
              size={control._formValues.eggSize}
              subtype={control._formValues.productSubType}
            />

            {/* Weight Range Selection (for chicken only) */}
            <WeightRangeSelection
              control={control}
              productType={watchedProductType as "CHICKEN" | "EGG" | "MILK"}
              weightRange={control._formValues.weightRangeInKgPerUnit}
              onWeightRangeChange={onWeightRangeChange}
            />
          </div>
        ) : (
          <>
            {/* Quantity Selection - For non-CHICKEN products */}
            <QuantitySelection
              control={control}
              minQuantity={minQuantity}
              productType={watchedProductType as $Enums.FarmType}
              quantity={watchedQuantity}
              size={control._formValues.eggSize}
              subtype={control._formValues.productSubType}
            />
          </>
        )}

        {/* Delivery Details */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr] lg:items-start">
          {/* Delivery Address Section - Left side, takes 2 columns on large screens */}
          <div className="rounded-lg border bg-card p-6 shadow-sm transition-shadow hover:shadow-md">
            <div className="mb-6 space-y-1">
              <h3 className="text-lg font-semibold text-foreground">
                {t("form.deliveryAddressTitle")}
              </h3>
              <p className="text-sm text-muted-foreground">
                {t("form.deliveryAddressDescription")}
              </p>
            </div>
            <LocationSelector
              control={control}
              district={watchedDeliveryDistrict}
              province={watchedDeliveryProvince}
              tehsil={watchedDeliveryTehsil}
              onDistrictChange={onDistrictChange}
              onProvinceChange={onProvinceChange}
              onTehsilChange={onTehsilChange}
            />
          </div>

          {/* Delivery Date Section - Right side, takes 1 column on large screens */}
          <div className="rounded-lg border bg-card p-6 shadow-sm transition-shadow hover:shadow-md">
            <div className="mb-6 space-y-1">
              <h3 className="text-lg font-semibold text-foreground">
                {t("form.preferredDateTitle")}
              </h3>
              <p className="text-sm text-muted-foreground">
                {t("form.preferredDateDescription")}
              </p>
            </div>
            <DeliveryDateAndTime
              control={control}
              deliveryTimeEnd={watchedDeliveryTimeEnd}
              deliveryTimeStart={watchedDeliveryTimeStart}
              isTimeSlotValid={isTimeSlotValid}
              onTimeEndChange={onTimeEndChange}
              onTimeStartChange={onTimeStartChange}
            />
          </div>
        </div>

        {/* Google Maps Location */}
        <GoogleMapsLocation
          control={control}
          deliveryDistrict={watchedDeliveryDistrict}
          deliveryLocation={watchedDeliveryLocation}
          deliveryProvince={watchedDeliveryProvince}
          deliveryTehsil={watchedDeliveryTehsil}
          onAddressChange={onAddressChange}
          onFormTrigger={onFormTrigger}
        />

        {/* Transport Option */}
        <FormField
          control={control}
          name="hasOwnVehicle"
          render={({ field }) => (
            <FormItem data-field="hasOwnVehicle">
              <FormLabel className="flex items-center gap-2">
                {t("form.ownVehicle")}
                <Popover
                  open={isTransportInfoOpen}
                  onOpenChange={setIsTransportInfoOpen}
                >
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      onClick={() => setIsTransportInfoOpen((prev) => !prev)}
                      onMouseEnter={() => setIsTransportInfoOpen(true)}
                      onMouseLeave={() => setIsTransportInfoOpen(false)}
                      className="inline-flex items-center justify-center rounded-full p-0.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      aria-label={t("form.ownVehicleAriaLabel")}
                    >
                      <Info className="size-4" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="z-[9999] max-w-xs border border-gray-200 bg-popover text-popover-foreground shadow-lg"
                    side="top"
                    sideOffset={5}
                    align="start"
                  >
                    <p className="text-sm">{t("form.ownVehicleHelp")}</p>
                  </PopoverContent>
                </Popover>
              </FormLabel>
              <FormControl>
                <RadioGroup
                  className="grid grid-cols-2 gap-2"
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem id="own-yes" value="yes" />
                    <Label htmlFor="own-yes">{t("form.yes")}</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem id="own-no" value="no" />
                    <Label htmlFor="own-no">{t("form.no")}</Label>
                  </div>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Separator />

        <OrderSummary
          deliveryLocation={watchedDeliveryLocation}
          hasOwnVehicle={watchedHasOwnVehicle}
          isFormSubmitted={isFormSubmitted}
          phoneNumber={control._formValues.buyerPhone}
          phoneNumberError={phoneNumberError}
          quantityLabel={`${watchedQuantity} ${unit}`}
          deliveryDateLabel={(() => {
            if (!watchedDeliveryDate) return t("form.notSelected")
            const dateStr = formatDate(watchedDeliveryDate)
            const start = watchedDeliveryTimeStart
            const end = watchedDeliveryTimeEnd
            if (start && end) {
              return `${dateStr} • ${formatTimeRange(start, end)}`
            }
            return dateStr
          })()}
          eggSizeLabel={
            watchedProductType === "EGG" && control._formValues.eggSize
              ? EGG_SIZE_WEIGHTS[control._formValues.eggSize as EggSize]
              : undefined
          }
          locationLabel={(() => {
            if (
              !watchedDeliveryProvince ||
              !watchedDeliveryDistrict ||
              !watchedDeliveryTehsil
            ) {
              return undefined
            }
            const provinceLabels = FORM_TO_DB_PROVINCE_MAP
            const provinceLabel =
              provinceLabels[
                watchedDeliveryProvince as keyof typeof FORM_TO_DB_PROVINCE_MAP
              ] || watchedDeliveryProvince
            return `${formatLocationName(watchedDeliveryTehsil)}, ${formatLocationName(watchedDeliveryDistrict)}, ${formatLocationName(provinceLabel)}`
          })()}
          productLabel={formatProductDisplay(
            watchedProductType as $Enums.FarmType,
            control._formValues.productSubType,
            control._formValues.eggSize as EggSize
          )}
          productType={watchedProductType}
          productSubType={control._formValues.productSubType}
          weightRangeLabel={
            watchedProductType === "CHICKEN" &&
            control._formValues.weightRangeInKgPerUnit
              ? control._formValues.weightRangeInKgPerUnit
              : undefined
          }
        />

        {/* Order Submission - Place Order Button and Turnstile */}
        <OrderSubmission
          enabled={enabled}
          executeTurnstile={executeTurnstile}
          formData={formData}
          getButtonText={getButtonText}
          isPending={isPending}
          isRedirecting={isRedirecting}
          isSubmitting={isSubmitting}
          isVerifying={isVerifying}
          setTurnstileStatus={setTurnstileStatus}
          turnstileStatus={turnstileStatus}
          onSubmit={onSubmit}
        />
      </CardContent>
    </Card>
  )
}
