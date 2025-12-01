/* eslint-disable @typescript-eslint/no-unnecessary-condition */
"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Separator } from "@package/ui/separator"
import { formatProductDisplay, getUnitFor } from "@package/utils"
import { CalendarDays, Phone, Plus, Save } from "lucide-react"
import Link from "next/link"

import type { TurnstileStatus } from "@/hooks/useTurnstile"
import type { ContractInput } from "@package/validations"
import type { UseFormReturn } from "react-hook-form"

import { TurnstileWidget } from "@/components/Security/Turnstile/TurnstileWidget"
import { useAuth } from "@/hooks/useAuth"
import { formatDate, formatTimeRange } from "@/lib/buyerStatusAndDateUtils"
import { isTurnstileEnabled } from "@/lib/turnstile.client"

type ContractSummaryProps = {
  form: UseFormReturn<ContractInput>
  phoneNumber?: string
  phoneNumberError?: string
  isFormSubmitted?: boolean
  onSave: () => void
  // Turnstile props
  turnstileStatus?: TurnstileStatus
  isVerifying?: boolean
  executeTurnstile?: React.MutableRefObject<(() => void) | undefined>
  onTurnstileToken?: (token: string) => void
  // API state props
  isPending?: boolean
  // Button text function
  getButtonText?: () => string
}

export function ContractSummary({
  form,
  phoneNumber,
  phoneNumberError,
  isFormSubmitted,
  onSave,
  turnstileStatus,
  isVerifying,
  executeTurnstile,
  onTurnstileToken,
  isPending,
  getButtonText,
}: ContractSummaryProps) {
  const { user } = useAuth()
  const enabled = isTurnstileEnabled()

  // Watch form values
  const productType = form.watch("productType")
  const productSubType = form.watch("productSubType")
  const eggSize = form.watch("eggSize")
  const weightRangeInKgPerUnit = form.watch("weightRangeInKgPerUnit")
  const quantity = form.watch("quantity")
  const deliveryFrequency = form.watch("deliveryFrequency")
  const startDate = form.watch("startDate")
  const endDate = form.watch("endDate")
  const deliveryLocation = form.watch("deliveryLocation")
  const deliveryProvince = form.watch("deliveryProvince")
  const deliveryDistrict = form.watch("deliveryDistrict")
  const deliveryTehsil = form.watch("deliveryTehsil")
  const hasOwnVehicle = form.watch("hasOwnVehicle")
  const deliveryTimeStart = form.watch("deliveryTimeSlotStart")
  const deliveryTimeEnd = form.watch("deliveryTimeSlotEnd")
  const unit = getUnitFor(productType)

  // Format phone number for display (same logic as OrderSummary)
  const formatPhoneForDisplay = (phone: string | null | undefined) => {
    if (!phone) return ""
    // For Pakistani numbers, keep the leading 0 but remove +92 country code
    if (phone.startsWith("+92")) {
      return phone.replace(/^\+92/, "0")
    }
    // If it already starts with 0, keep it as is
    if (phone.startsWith("0")) {
      return phone
    }
    // If it doesn't start with 0 or +92, assume it needs the leading 0
    return `0${phone}`
  }

  // Use form phone number if provided, otherwise fallback to user phone (same as OrderSummary)
  const displayPhoneNumber = phoneNumber || user?.phone
  const hasPhoneNumber =
    displayPhoneNumber && displayPhoneNumber.trim().length > 0

  // Check if phone number is required and missing (same as OrderSummary)
  const isPhoneNumberRequired = isFormSubmitted && !hasPhoneNumber
  const showPhoneError = isPhoneNumberRequired || phoneNumberError

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Contract Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Product Details */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">
              Product Details
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Product:</span>
                <span className="font-medium">
                  {formatProductDisplay(productType, productSubType, eggSize)}
                  {productType === "CHICKEN" &&
                    weightRangeInKgPerUnit &&
                    ` (${weightRangeInKgPerUnit})`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Quantity (per order):</span>
                <span className="font-medium">
                  {quantity} {unit}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Frequency:</span>
                <span className="font-medium">{deliveryFrequency}</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Delivery Details */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">
              Delivery Details
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Start Date:</span>
                <span className="font-medium">
                  {startDate ? formatDate(startDate) : "Not selected"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>End Date:</span>
                <span className="font-medium">
                  {endDate ? formatDate(endDate) : "Not selected"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Time:</span>
                <span className="font-medium">
                  {deliveryTimeStart && deliveryTimeEnd
                    ? formatTimeRange(deliveryTimeStart, deliveryTimeEnd)
                    : "Not selected"}
                </span>
              </div>
              {deliveryProvince && deliveryDistrict && deliveryTehsil && (
                <div className="flex justify-between">
                  <span>Address:</span>
                  <span className="font-medium">
                    {deliveryTehsil}, {deliveryDistrict}, {deliveryProvince}
                  </span>
                </div>
              )}
              {deliveryLocation && (
                <div className="flex justify-between">
                  <span>Location:</span>
                  <span className="max-w-[200px] truncate text-right font-medium">
                    <a
                      className="text-blue-600 hover:underline"
                      href={deliveryLocation}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      View Location
                    </a>
                  </span>
                </div>
              )}
              {hasOwnVehicle && (
                <div className="flex justify-between">
                  <span>Transport:</span>
                  <span className="font-medium">
                    {hasOwnVehicle === "yes" ? "Own Vehicle" : "Need Transport"}
                  </span>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Contact Information */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">
              Contact Information
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span>Phone Number:</span>
                <div className="flex items-center gap-2">
                  {hasPhoneNumber ? (
                    <div className="flex items-center gap-1">
                      <Phone className="size-3" />
                      <span className="font-medium">
                        {formatPhoneForDisplay(displayPhoneNumber)}
                      </span>
                    </div>
                  ) : (
                    <Button
                      asChild
                      className="h-6 px-2 text-xs text-orange-600 hover:text-orange-700"
                      size="sm"
                      variant="ghost"
                    >
                      <Link href="/profile">
                        <Plus className="mr-1 size-3" />
                        Add Phone Number
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
              {showPhoneError && (
                <div className="mt-1 text-xs text-red-600">
                  Phone number is required for contract processing
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Contract Process Info */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">
              What happens next?
            </h4>
            <div className="space-y-1 text-xs text-muted-foreground">
              <p>
                • Sellers will review your contract and send competitive offers
              </p>
              <p>• You can compare prices and negotiate with sellers</p>
              <p>• Final price will be determined through negotiations</p>
              <p>• Orders will be auto-generated based on your schedule</p>
            </div>
          </div>

          <div className="rounded-md bg-blue-50 p-3 text-xs text-blue-700">
            <p className="font-medium">💡 Pro Tip:</p>
            <p>
              Having a phone number helps sellers contact you directly for
              faster delivery coordination.
            </p>
          </div>

          {/* Turnstile Widget */}
          {enabled && onTurnstileToken && (
            <TurnstileWidget
              className="pt-1"
              execute={executeTurnstile}
              onStatusChange={() => {}} // Status is managed in parent
              onToken={onTurnstileToken}
            />
          )}

          <div className="pt-2">
            <Button
              className="w-full bg-orange-600 hover:bg-orange-700"
              disabled={
                isVerifying ||
                isPending ||
                (enabled &&
                  (turnstileStatus === "loading" ||
                    turnstileStatus === "error"))
              }
              onClick={onSave}
            >
              <Save className="mr-2 size-4" />
              {getButtonText ? getButtonText() : "Create Contract"}
            </Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>
            <CalendarDays className="mr-2 inline-block size-5" /> Info
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Contracts auto-generate orders ahead of delivery. Orders auto-confirm
          24 hours before delivery.
        </CardContent>
      </Card>
    </div>
  )
}
