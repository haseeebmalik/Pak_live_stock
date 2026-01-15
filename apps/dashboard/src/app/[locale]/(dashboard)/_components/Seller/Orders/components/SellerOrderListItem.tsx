"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  getUnitFor,
  normalizeQuantityToProperUnits,
  parseQuantity,
} from "@package/utils"
import { Eye, MapPin, Package } from "lucide-react"
import { useRouter } from "next/navigation"

import type { $Enums } from "@package/db"

import { useLocale } from "@/hooks/useLocale"
import { formatDeliverySchedule } from "@/lib/buyerStatusAndDateUtils"
import {
  getSellerOrderDisplayStatus,
  type SellerOrderStatus,
  shouldShowSellerPriceInfo,
} from "@/lib/sellerStatusAndDateUtils"
import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"
import { formatSellerCurrency } from "@/lib/sellerStatusAndDateUtils/statusUtils"

interface SellerOrderListItemProps {
  id: string
  productType: string
  quantity: string
  status: $Enums.OrderStatus
  totalAmount: string
  deliveryDate: string
  deliveryTimeSlot?: { startTime: string; endTime: string; timezone: string }
  buyerName: string
  buyerLocation: string
  deliveryTehsil?: string
  deliveryDistrict?: string
  deliveryProvince?: string

  // Offer-related props for seller experience
  myOfferStatus?: string
  offerExpiresAt?: string
  expiresAt?: string

  // Transport information
  hasOwnVehicle?: boolean
}

export function SellerOrderListItem({
  id,
  productType,
  quantity,
  status,
  hasOwnVehicle,
  totalAmount,
  deliveryDate,
  deliveryTimeSlot,
  buyerName,
  buyerLocation,
  deliveryTehsil,
  deliveryDistrict,
  deliveryProvince,
  myOfferStatus = "NO_OFFER",
  offerExpiresAt,
  expiresAt,
}: SellerOrderListItemProps) {
  const router = useRouter()
  const { locale } = useLocale()

  // Normalize quantity display to proper units
  const { value: qtyValue, unit: qtyUnit } = parseQuantity(quantity)
  const normalizedQuantity = normalizeQuantityToProperUnits(
    productType as "EGG" | "CHICKEN" | "MILK",
    {
      value: qtyValue,
      unit: qtyUnit,
    }
  )
  // Ensure unit is always present - use default unit for product type if missing
  const finalUnit =
    normalizedQuantity.unit ||
    getUnitFor(productType as "EGG" | "CHICKEN" | "MILK")
  // Format unit for display (convert "liter" to "L" for consistency)
  const displayUnit = finalUnit === "liter" ? "L" : finalUnit
  const displayQuantity = `${normalizedQuantity.value} ${displayUnit}`

  // Format delivery location: capitalize first letter, lowercase rest for each word
  // Format: "Tehsil, District, Province" (e.g., "Jand, Attock, Punjab")
  const formatLocation = (str: string): string => {
    if (!str) return ""
    return str
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ")
  }

  const formattedLocation = (() => {
    const parts: string[] = []
    if (deliveryTehsil) parts.push(formatLocation(deliveryTehsil))
    if (deliveryDistrict) parts.push(formatLocation(deliveryDistrict))
    if (deliveryProvince) parts.push(formatLocation(deliveryProvince))
    return parts.length > 0 ? parts.join(", ") : buyerLocation
  })()

  const handleViewDetails = () => {
    router.push(`/${locale}/seller/orders/${id}`)
  }

  const renderTotalAmount = () => {
    if (shouldShowSellerPriceInfo(status as SellerOrderStatus, expiresAt)) {
      return (
        <p className="text-lg font-bold">{formatSellerCurrency(totalAmount)}</p>
      )
    }
    return null
  }

  // Get the offer-aware status for display using the new comprehensive function
  const getDisplayStatus = () => {
    // Create a mock order object for the new display status function
    const orderForStatus = {
      id,
      status,
      hasOwnVehicle,
      myOfferStatus: myOfferStatus as
        | "NO_OFFER"
        | "OFFER_SENT"
        | "OFFER_PENDING"
        | "OFFER_ACCEPTED"
        | "OFFER_REJECTED"
        | "OFFER_COUNTERED"
        | "OFFER_EXPIRED"
        | "OFFER_WITHDRAWN",

      offerExpiresAt,
      expiresAt,
      createdAt: new Date().toISOString(), // Mock creation date
    }

    return getSellerOrderDisplayStatus(orderForStatus)
  }

  return (
    <Card className="group relative overflow-hidden border-l-4 border-l-primary/20 transition-all duration-200 hover:shadow-lg">
      {/* Background wash */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/60 via-slate-50/30 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-blue-100/15 to-slate-100/20" />

      {/* Mobile-optimized header */}
      <CardHeader className="relative z-10 pb-2 sm:pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center gap-2">
              <CardTitle className="truncate text-base sm:text-lg">
                {id}
              </CardTitle>
              <Badge
                className={`shrink-0 text-xs ${getDisplayStatus().className}`}
              >
                {getDisplayStatus().label}
              </Badge>
            </div>
            <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:gap-4 sm:text-sm">
              <div className="flex items-center gap-1">
                <Package className="size-3 sm:size-4" />
                <span className="truncate">
                  {productType} • {displayQuantity}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="size-3 sm:size-4" />
                <span className="truncate">{formattedLocation}</span>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            {renderTotalAmount()}
          </div>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 pt-0">
        {/* Key info - always visible */}
        <div className="mb-3">
          <div className="mb-1 text-sm text-muted-foreground">
            <span className="font-medium">Buyer:</span> {buyerName}
          </div>
          <div className="text-sm text-muted-foreground">
            <span className="font-medium">
              {hasOwnVehicle ? "Pick up:" : "Delivery:"}
            </span>{" "}
            {formatDeliverySchedule(deliveryDate, deliveryTimeSlot) ||
              formatDateConsistent(deliveryDate)}
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-4 flex justify-start">
          <Button
            className="text-xs sm:text-sm"
            size="sm"
            variant="outline"
            onClick={handleViewDetails}
          >
            <Eye className="mr-2 size-4" />
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
