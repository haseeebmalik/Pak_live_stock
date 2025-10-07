"use client"

import { useMemo } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"
import { formatTimeRange } from "@/lib/buyerStatusAndDateUtils"
import {
  getSellerContractStatusDisplay,
  type SellerContractListItem as SellerContractListItemType,
} from "@/lib/mock/seller/contracts"
import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"

interface SellerContractListItemProps {
  id: string
  productType: string
  subtype: string
  quantity: string
  buyerLocation: string
  deliveryFrequency: string
  period: string
  pricePerUnit: string
  totalOrderValue?: string
  totalContractValue: string
  timeSlot: { startTime: string; endTime: string; timezone?: string }
  status: string
  bidsCount: number
  ordersGenerated: number
  nextDelivery: string
  createdAt: string
  expiresAt?: string
  expiresAtIso?: string
}

export function SellerContractListItem({
  id,
  productType,
  quantity,
  deliveryFrequency,
  period,
  totalContractValue,
  timeSlot,
  status,
  ordersGenerated,
  nextDelivery,
}: SellerContractListItemProps) {
  const router = useRouter()
  const { locale } = useLocale()
  type SellerStatus = SellerContractListItemType["status"]
  const normalizedStatus =
    status === "PENDING_BID" ? "BID_SENT" : (status as SellerStatus)
  const statusDisplay = getSellerContractStatusDisplay(normalizedStatus)

  const nextDeliveryDisplay = useMemo(() => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(nextDelivery)) {
      return formatDateConsistent(nextDelivery)
    }
    return nextDelivery
  }, [nextDelivery])

  // Seller side: no expiry banner required

  return (
    <div className="rounded-lg border p-4 transition-colors hover:bg-gray-50/50">
      <div className="mb-3 flex items-start justify-between">
        <div>
          <h4 className="text-lg font-semibold">{id}</h4>
          <p className="text-sm text-muted-foreground">
            {productType} • {quantity}{" "}
            <span className="align-middle text-[10px] text-muted-foreground">
              (per order)
            </span>
          </p>
          {/* Intentionally hide price details in list items to keep UI clean */}
        </div>
        <div className="text-right">
          {totalContractValue &&
          (status === "ACTIVE" || status === "PAUSED") ? (
            <p className="text-lg font-bold">{totalContractValue}</p>
          ) : null}
          <div className="flex items-center justify-end gap-2">
            <Badge className={statusDisplay.className}>
              {statusDisplay.label}
            </Badge>
            {status === "PENDING_BID" && typeof window !== "undefined"
              ? null
              : null}
          </div>
        </div>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-4 text-sm text-muted-foreground">
        <div>
          <span className="font-medium">Frequency:</span> {deliveryFrequency}
        </div>
        <div>
          <span className="font-medium">Time Slot:</span>{" "}
          {formatTimeRange(
            timeSlot.startTime,
            timeSlot.endTime,
            timeSlot.timezone
          )}
        </div>
        <div>
          <span className="font-medium">Period:</span> {period}
        </div>
        <div>
          <span className="font-medium">Next Delivery:</span>{" "}
          {nextDeliveryDisplay}
        </div>
        <div>
          <span className="font-medium">Orders Generated:</span>{" "}
          {ordersGenerated}
        </div>
        <div>
          <span className="font-medium">Status:</span> {statusDisplay.label}
        </div>
      </div>

      {/* No expiry notification on seller side */}

      <div className="mt-4 flex items-center">
        <Button
          size="sm"
          variant="outline"
          onClick={() => router.push(`/${locale}/seller/contracts/${id}`)}
        >
          View Details
        </Button>
      </div>
    </div>
  )
}
