"use client"

import { useEffect, useMemo, useState } from "react"

import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { formatCurrency } from "@package/utils"
import { Bell, Calendar, Package } from "lucide-react"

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
    if (shouldShowPriceInfo(effectiveStatus, expiresAtIso)) {
      return <p className="text-lg font-bold">{formatCurrency(totalAmount)}</p>
    }
    return null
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
                className={`shrink-0 text-xs ${getOrderBadgeClass(effectiveStatus)}`}
              >
                {getOrderStatusText(effectiveStatus)}
              </Badge>
            </div>
            <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:gap-4 sm:text-sm">
              <div className="flex items-center gap-1">
                <Package className="size-3 sm:size-4" />
                <span className="truncate">
                  {productType} • {quantity}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="size-3 sm:size-4" />
                <span className="truncate">
                  {formatDeliverySchedule(deliveryDate, deliveryTimeSlot) ||
                    "Not scheduled"}
                </span>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            {renderTotalAmount()}
            {mounted &&
              isOrderPendingWithBids(effectiveStatus, activeBidsCount) && (
                <span className="inline-flex items-center gap-1.5 rounded bg-green-200 px-2.5 py-0.5 text-[12px] font-semibold text-green-900 ring-1 ring-green-300">
                  <Bell className="size-3" />
                  {activeBidsCount} Bid{activeBidsCount > 1 ? "s" : ""}
                </span>
              )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 pt-0">
        {/* Key info - always visible */}
        <div className="mb-3">
          <div className="text-sm text-muted-foreground">
            <span className="font-medium">Transport:</span>{" "}
            {hasOwnVehicle ? "Own Vehicle" : "Need Transport"}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex gap-2">
          <OrderActionButtons orderId={id} size="sm" />
        </div>

        {/* Expiration banner */}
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
      </CardContent>
    </Card>
  )
}
