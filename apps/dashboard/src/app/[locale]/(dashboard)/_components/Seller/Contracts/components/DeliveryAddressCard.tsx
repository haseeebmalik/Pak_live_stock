"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { MapPin, Phone, User } from "lucide-react"

import { CopyPhoneButton } from "./CopyPhoneButton"

function BuyerInfoSection({
  contractStatus,
  buyerName,
  buyerPhone,
}: {
  contractStatus: string
  buyerName?: string
  buyerPhone?: string
}) {
  const shouldShowBuyerPhone =
    contractStatus !== "PENDING_OFFER" &&
    contractStatus !== "OFFER_SENT" &&
    contractStatus !== "BUYER_COUNTER"

  if (!buyerName && !buyerPhone) {
    return null
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <User className="size-4 text-muted-foreground" />
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Buyer Information
        </p>
      </div>
      <div className="rounded-lg bg-gray-50 p-3">
        {buyerName && (
          <div className="mb-2 flex items-center gap-2">
            <User className="size-4 text-gray-600" />
            <p className="text-sm font-medium text-gray-900">{buyerName}</p>
          </div>
        )}
        {buyerPhone && shouldShowBuyerPhone && (
          <div className="flex items-center gap-2">
            <Phone className="size-4 text-gray-600" />
            <p className="text-sm font-medium text-gray-900">{buyerPhone}</p>
            <CopyPhoneButton phoneNumber={buyerPhone} />
          </div>
        )}
        {buyerPhone && !shouldShowBuyerPhone && (
          <div className="flex items-center gap-2">
            <Phone className="size-4 text-gray-400" />
            <p className="text-sm italic text-gray-500">
              Phone number will be available after contract confirmation
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export function DeliveryAddressCard({
  address,
  contractStatus,
  buyerName,
  buyerPhone,
  className,
}: {
  address: string
  contractStatus: string
  buyerName?: string
  buyerPhone?: string
  className?: string
}) {
  return (
    <Card
      className={`border-l-4 border-l-purple-500 shadow-md transition-shadow duration-200 hover:shadow-lg ${
        className ?? ""
      }`}
    >
      <CardHeader className="border-b bg-gradient-to-r from-purple-50 to-pink-50 py-4">
        <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-purple-900">
          <div className="rounded-full bg-purple-100 p-2">
            <MapPin className="size-6 text-purple-600" />
          </div>
          Delivery Address
        </CardTitle>
        <p className="ml-11 text-sm text-purple-700/80">
          Contract delivery location
        </p>
      </CardHeader>
      <CardContent className="p-4">
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-muted-foreground" />
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Delivery Address
              </p>
            </div>
            <div className="rounded-lg bg-gray-50 p-3">
              <p className="break-words text-sm font-medium text-gray-900">
                {address}
              </p>
            </div>
          </div>

          <BuyerInfoSection
            buyerName={buyerName}
            buyerPhone={buyerPhone}
            contractStatus={contractStatus}
          />
        </div>
      </CardContent>
    </Card>
  )
}
