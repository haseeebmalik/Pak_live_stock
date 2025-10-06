"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Eye } from "lucide-react"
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
  bidsCount?: number

  // Bid-related props for seller experience
  myBidStatus?: string
  bidExpiresAt?: string
  expiresAt?: string

  // Transport information
  hasOwnVehicle?: boolean
}

export function SellerOrderListItem({
  id,
  productType,
  quantity,
  status,
  totalAmount,
  deliveryDate,
  deliveryTimeSlot,
  buyerName,
  buyerLocation,
  bidsCount = 0,
  myBidStatus = "NO_BID",
  bidExpiresAt,
  expiresAt,
  hasOwnVehicle,
}: SellerOrderListItemProps) {
  const router = useRouter()
  const { locale } = useLocale()

  const handleViewDetails = () => {
    router.push(`/${locale}/seller/orders/${id}`)
  }
  const renderTotalAmount = () => {
    if (shouldShowSellerPriceInfo(status as SellerOrderStatus)) {
      return (
        <p className="text-lg font-bold">{formatSellerCurrency(totalAmount)}</p>
      )
    }
    return null
  }

  // Get the bid-aware status for display using the new comprehensive function
  const getDisplayStatus = () => {
    // Create a mock order object for the new display status function
    const orderForStatus = {
      id,
      status,
      myBidStatus: myBidStatus as
        | "NO_BID"
        | "BID_SENT"
        | "BID_PENDING"
        | "BID_ACCEPTED"
        | "BID_REJECTED"
        | "BID_COUNTERED"
        | "BID_EXPIRED"
        | "BID_WITHDRAWN",
      bidsCount,
      bidExpiresAt,
      expiresAt,
      createdAt: new Date().toISOString(), // Mock creation date
    }

    return getSellerOrderDisplayStatus(orderForStatus)
  }

  return (
    <div className="rounded-lg border p-4 transition-colors hover:bg-gray-50/50">
      <div className="mb-3 flex items-start justify-between">
        <div>
          <h4 className="flex items-center gap-1 text-lg font-semibold">
            {id}
          </h4>
          <p className="text-sm text-muted-foreground">
            {productType} • {quantity}
          </p>
        </div>
        <div className="text-right">
          {renderTotalAmount()}
          <div className="flex items-center justify-end gap-2">
            <Badge className={getDisplayStatus().className}>
              {getDisplayStatus().label}
            </Badge>
          </div>
        </div>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-4 text-sm text-muted-foreground">
        <div>
          <span className="font-medium">Buyer:</span> {buyerName}
        </div>
        <div>
          <span className="font-medium">Location:</span> {buyerLocation}
        </div>
        <div>
          <span className="font-medium">Delivery:</span>{" "}
          {formatDeliverySchedule(deliveryDate, deliveryTimeSlot) ||
            formatDateConsistent(deliveryDate)}
        </div>
        <div>
          <span className="font-medium">Status:</span>{" "}
          {getDisplayStatus().label}
        </div>
        <div>
          <span className="font-medium">Transport:</span>{" "}
          {hasOwnVehicle ? "Buyer's Vehicle" : "Need Transport"}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" onClick={handleViewDetails}>
          <Eye className="mr-2 size-4" />
          View Details
        </Button>
      </div>
    </div>
  )
}
