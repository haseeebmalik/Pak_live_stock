"use client"

import { useEffect, useMemo, useState } from "react"

import { Badge } from "@package/ui/badge"
import { formatCurrency } from "@package/utils"
import { Bell } from "lucide-react"

import type { $Enums } from "@package/db"

import {
  formatDeliverySchedule,
  getActiveBidsCount,
  getEffectiveOrderStatus,
  getOrderBadgeClass,
  getOrderExpirationBanner,
  getOrderStatusText,
  isOrderPendingWithBids,
  shouldShowPriceInfo,
} from "@/lib/buyerStatusAndDateUtils"
import { getBidsForOrder } from "@/lib/mock/orders"

import { OrderActionButtons } from "./OrderActionButtons"

export type OrderListItemProps = {
  id: string
  productType: $Enums.FarmType
  quantity: string
  totalAmount: string
  status: $Enums.OrderStatus
  deliveryDate?: string
  deliveryTimeSlot?: { startTime: string; endTime: string; timezone: string }
  hasOwnVehicle?: boolean
  expiresAt?: string
  expiresAtIso?: string
  isRecurringOrder?: boolean
  autoConfirmAtIso?: string
  // Transport provider information
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
}

export function OrderListItem({
  id,
  productType,
  quantity,
  totalAmount,
  status,
  deliveryDate,
  deliveryTimeSlot,
  hasOwnVehicle,
  expiresAt,
  expiresAtIso,
  isRecurringOrder,
  autoConfirmAtIso,
}: OrderListItemProps) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])
  // Use centralized status resolution
  const effectiveStatus = getEffectiveOrderStatus(status, expiresAtIso, {
    isRecurringOrder,
    autoConfirmAtIso,
  })

  // Use centralized active bids count calculation
  const activeBidsCount = useMemo(() => {
    if (!mounted) return 0
    return getActiveBidsCount(id, expiresAtIso, getBidsForOrder)
  }, [mounted, id, expiresAtIso])

  const renderTotalAmount = () => {
    if (shouldShowPriceInfo(effectiveStatus)) {
      return <p className="text-lg font-bold">{formatCurrency(totalAmount)}</p>
    }
    return null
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
            {mounted &&
              isOrderPendingWithBids(effectiveStatus, activeBidsCount) && (
                <span className="inline-flex items-center gap-1.5 rounded bg-green-200 px-2.5 py-0.5 text-[12px] font-semibold text-green-900 ring-1 ring-green-300">
                  <Bell className="size-3" />
                  {activeBidsCount} Bid{activeBidsCount > 1 ? "s" : ""}
                </span>
              )}
            <Badge
              className={getOrderBadgeClass(effectiveStatus, activeBidsCount)}
            >
              {getOrderStatusText(effectiveStatus)}
            </Badge>
          </div>
        </div>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-4 text-sm text-muted-foreground">
        <div>
          <span className="font-medium">Delivery:</span>{" "}
          {formatDeliverySchedule(deliveryDate, deliveryTimeSlot) ||
            "Not scheduled"}
        </div>
        <div>
          <span className="font-medium">Transport:</span>{" "}
          {hasOwnVehicle ? "Own Vehicle" : "Need Transport"}
        </div>
        <div>
          <span className="font-medium">Status:</span>{" "}
          {getOrderStatusText(effectiveStatus)}
        </div>
        {/* removed inline expires display to avoid duplication */}
      </div>

      <div className="flex items-center gap-2">
        <OrderActionButtons orderId={id} size="sm" />
      </div>

      <div className="mt-3">
        {(() => {
          const banner = getOrderExpirationBanner(
            status,
            expiresAt,
            expiresAtIso
          )
          if (!banner) return null
          return (
            <div
              className={`rounded-md border px-3 py-2 text-xs ${banner.bannerClass}`}
            >
              {banner.label}
            </div>
          )
        })()}
      </div>
    </div>
  )
}
