/* eslint-disable import/order, sort-imports, react/jsx-sort-props */
"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Separator } from "@package/ui/separator"
import { Phone, Plus } from "lucide-react"

import { PhoneUpdateDialog } from "@/components/PhoneUpdateDialog/PhoneUpdateDialog"
import { useAuth } from "@/hooks/useAuth"
import {
  formatPhoneForDisplay,
  getPhoneHelpText,
  parsePhoneNumber,
} from "@/lib/phoneUtils"

type Props = {
  productLabel: string
  /** When provided with productSubType, used to show translated product name (e.g. Chicken - Broiler → چکن - برائلر) */
  productType?: string
  productSubType?: string
  eggSizeLabel?: string
  weightRangeLabel?: string
  quantityLabel: string
  deliveryDateLabel: string
  locationLabel?: string
  deliveryLocation?: string
  hasOwnVehicle?: string
  phoneNumber?: string
  phoneNumberError?: string
  isFormSubmitted?: boolean
}

const CHICKEN_SUBTYPES = ["BROILER", "DESI", "LAYER"] as const

export function OrderSummary({
  productLabel,
  productType,
  productSubType,
  eggSizeLabel,
  weightRangeLabel,
  quantityLabel,
  deliveryDateLabel,
  locationLabel,
  deliveryLocation,
  hasOwnVehicle,
  phoneNumber,
  phoneNumberError,
  isFormSubmitted,
}: Props) {
  const { t } = useTranslation(["dashboard", "orderCreate"])
  const { user, userQuery } = useAuth()
  const [isPhoneDialogOpen, setIsPhoneDialogOpen] = useState(false)

  // Show translated product name (e.g. چکن - برائلر) when productType + productSubType are provided and subtype is known
  const displayProductLabel =
    productType &&
    productSubType &&
    productType === "CHICKEN" &&
    (CHICKEN_SUBTYPES as readonly string[]).includes(productSubType)
      ? `${t("orderCreate:productSelection.productTypes.CHICKEN")} - ${t(`orderCreate:productSelection.subtypes.${productSubType}`)}`
      : productLabel

  // Format phone number for display using shared phone utils (same as profile)
  const getDisplayPhoneNumber = (phone: string | null | undefined) => {
    if (!phone) return ""
    const { countryCode, phoneNumber } = parsePhoneNumber(phone)
    return formatPhoneForDisplay(countryCode, phoneNumber)
  }

  // Use form phone number if provided, otherwise fallback to user phone
  const displayPhoneNumber = phoneNumber || user?.phone
  const hasPhoneNumber =
    displayPhoneNumber && displayPhoneNumber.trim().length > 0

  // Check if phone number is required and missing
  const isPhoneNumberRequired = isFormSubmitted && !hasPhoneNumber
  const showPhoneError = isPhoneNumberRequired || phoneNumberError

  // Country-specific help text (only shown for supported countries like Pakistan) — use translation in order summary
  const parsedPhone = displayPhoneNumber
    ? parsePhoneNumber(displayPhoneNumber)
    : null
  const phoneHelpTextRaw = parsedPhone
    ? getPhoneHelpText(parsedPhone.countryCode)
    : ""
  const phoneHelpText =
    parsedPhone?.countryCode === "+92"
      ? t("orderCreate:orderSummary.phoneHelpPakistan")
      : phoneHelpTextRaw

  const tOrderCreate = (key: string) => t(key, { ns: "orderCreate" })

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">
          {tOrderCreate("orderSummary.title")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Product Details */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted-foreground">
            {tOrderCreate("orderSummary.productDetails")}
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>{tOrderCreate("orderSummary.product")}</span>
              <span className="font-medium">
                {displayProductLabel}
                {eggSizeLabel ? ` (${eggSizeLabel})` : ""}
                {weightRangeLabel ? ` (${weightRangeLabel})` : ""}
              </span>
            </div>
            <div className="flex justify-between">
              <span>{tOrderCreate("orderSummary.quantity")}</span>
              <span className="font-medium">{quantityLabel}</span>
            </div>
          </div>
        </div>

        <Separator />

        {/* Delivery Details */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted-foreground">
            {tOrderCreate("orderSummary.deliveryDetails")}
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>
                {hasOwnVehicle === "yes"
                  ? tOrderCreate("orderSummary.pickUpDate")
                  : tOrderCreate("orderSummary.deliveryDate")}
              </span>
              <span className="font-medium">{deliveryDateLabel}</span>
            </div>
            {locationLabel && (
              <div className="flex justify-between">
                <span>{tOrderCreate("orderSummary.address")}</span>
                <span className="font-medium">{locationLabel}</span>
              </div>
            )}
            {deliveryLocation && (
              <div className="flex justify-between">
                <span>{tOrderCreate("orderSummary.location")}</span>
                <span className="max-w-[200px] truncate text-right font-medium">
                  <a
                    className="text-blue-600 hover:underline"
                    href={deliveryLocation}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {tOrderCreate("orderSummary.viewLocation")}
                  </a>
                </span>
              </div>
            )}
            {hasOwnVehicle && (
              <div className="flex justify-between">
                <span>{tOrderCreate("orderSummary.transport")}</span>
                <span className="font-medium">
                  {hasOwnVehicle === "yes"
                    ? tOrderCreate("orderSummary.ownVehicle")
                    : tOrderCreate("orderSummary.needTransport")}
                </span>
              </div>
            )}
          </div>
        </div>

        <Separator />

        {/* Contact Information */}
        <div className="space-y-2" id="phone-section">
          <h4 className="text-sm font-medium text-muted-foreground">
            {tOrderCreate("orderSummary.contactInformation")}
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span>{tOrderCreate("orderSummary.phoneNumber")}</span>
              <div className="flex items-center gap-2">
                {hasPhoneNumber ? (
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <Phone className="size-3" />
                      <span className="font-medium">
                        {getDisplayPhoneNumber(displayPhoneNumber)}
                      </span>
                    </div>
                    <Button
                      className="size-6 p-0 text-orange-600 hover:text-orange-700"
                      size="sm"
                      title={tOrderCreate("orderSummary.updatePhone")}
                      type="button"
                      variant="ghost"
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setIsPhoneDialogOpen(true)
                      }}
                    >
                      <Plus className="size-3" />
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
                    <Plus className="mr-1 size-3" />
                    {tOrderCreate("orderSummary.addPhoneNumber")}
                  </Button>
                )}
              </div>
            </div>
            {showPhoneError && (
              <div className="mt-1 text-xs text-red-600">
                {tOrderCreate("orderSummary.phoneRequired")}
              </div>
            )}
            <div className="mt-2 space-y-1">
              <div className="rounded-md border border-blue-200 bg-blue-50 p-2 text-xs text-blue-700">
                <p className="font-medium">
                  {tOrderCreate("orderSummary.phoneNoteTitle")}
                </p>
                <p>{tOrderCreate("orderSummary.phoneNote")}</p>
              </div>
              {phoneHelpText && (
                <p className="text-xs text-muted-foreground">{phoneHelpText}</p>
              )}
            </div>
          </div>
        </div>

        <Separator />
      </CardContent>

      <PhoneUpdateDialog
        open={isPhoneDialogOpen}
        onOpenChange={setIsPhoneDialogOpen}
        onSuccess={() => {
          // Refresh user data after phone update
          void userQuery.refetch()
        }}
      />
    </Card>
  )
}
