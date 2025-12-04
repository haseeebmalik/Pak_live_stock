"use client"

import { useState } from "react"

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

export function OrderSummary({
  productLabel,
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
  const { user, userQuery } = useAuth()
  const [isPhoneDialogOpen, setIsPhoneDialogOpen] = useState(false)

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

  // Country-specific help text (only shown for supported countries like Pakistan)
  const phoneHelpText = displayPhoneNumber
    ? getPhoneHelpText(parsePhoneNumber(displayPhoneNumber).countryCode)
    : ""

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Order Summary</CardTitle>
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
                {productLabel}
                {eggSizeLabel ? ` (${eggSizeLabel})` : ""}
                {weightRangeLabel ? ` (${weightRangeLabel})` : ""}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Quantity:</span>
              <span className="font-medium">{quantityLabel}</span>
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
              <span>Delivery Date:</span>
              <span className="font-medium">{deliveryDateLabel}</span>
            </div>
            {locationLabel && (
              <div className="flex justify-between">
                <span>Address:</span>
                <span className="font-medium">{locationLabel}</span>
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
        <div className="space-y-2" id="phone-section">
          <h4 className="text-sm font-medium text-muted-foreground">
            Contact Information
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span>Phone Number:</span>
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
                      title="Update phone number"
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
                    className="h-6 px-2 text-xs text-orange-600 hover:text-orange-700"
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
                    Add Phone Number
                  </Button>
                )}
              </div>
            </div>
            {showPhoneError && (
              <div className="mt-1 text-xs text-red-600">
                Phone number is required for order processing
              </div>
            )}
            <div className="mt-2 space-y-1">
              <div className="rounded-md border border-blue-200 bg-blue-50 p-2 text-xs text-blue-700">
                <p className="font-medium">💡 Note:</p>
                <p>WhatsApp number is preferred for easy communication.</p>
              </div>
              {phoneHelpText && (
                <p className="text-xs text-muted-foreground">{phoneHelpText}</p>
              )}
            </div>
          </div>
        </div>

        <Separator />

        {/* Order Process Info */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted-foreground">
            What happens next?
          </h4>
          <div className="space-y-1 text-xs text-muted-foreground">
            <p>• Sellers will review your order and send competitive offers</p>
            <p>• You can compare prices and negotiate with sellers</p>
            <p>• Final price will be determined through negotiations</p>
            <p>• Market rates are updated daily</p>
          </div>
        </div>

        <div className="rounded-md bg-blue-50 p-3 text-xs text-blue-700">
          <p className="font-medium">💡 Pro Tip:</p>
          <p>
            Having a phone number helps sellers contact you directly for faster
            delivery.
          </p>
        </div>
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
