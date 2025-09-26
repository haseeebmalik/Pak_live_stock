"use client"

import { useMemo } from "react"

import { Badge } from "@package/ui/badge"
import { Bell } from "lucide-react"

import type { $Enums } from "@package/db"

import { getBidsForOrder } from "@/lib/mock/orders"
import { getOrderBadgeClass, getOrderStatusText } from "@/lib/statusUtils"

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
}: OrderListItemProps) {
  const isExpired = (() => {
    if (typeof window === "undefined" || !expiresAtIso) return false
    const exp = new Date(expiresAtIso).getTime()
    const now = Date.now()
    return now >= exp
  })()

  const effectiveStatus: $Enums.OrderStatus =
    status === "ORDER_PENDING" && isExpired ? "ORDER_EXPIRED" : status
  // Compute active bids count dynamically
  const activeBidsCount = useMemo(() => {
    try {
      if (typeof window === "undefined") return 0
      const bids = getBidsForOrder(id)
      const now = Date.now()

      // Check if the order itself has expired
      const orderExpired = expiresAtIso
        ? new Date(expiresAtIso).getTime() <= now
        : false

      if (orderExpired) return 0

      return bids.filter((b) => {
        const isPending = b.status === "BID_PENDING"
        const created = new Date(b.createdAt).getTime()
        const expires = new Date(b.expiresAt).getTime()
        const hasValidWindow = created < expires && now < expires
        return isPending && hasValidWindow
      }).length
    } catch {
      return 0
    }
  }, [id, expiresAtIso])

  const renderTotalAmount = () => {
    if (
      effectiveStatus !== "ORDER_PENDING" &&
      effectiveStatus !== "ORDER_EXPIRED"
    ) {
      return <p className="text-lg font-bold">{totalAmount}</p>
    }
    return null
  }

  const renderBidsIndicator = () => {
    if (effectiveStatus === "ORDER_PENDING" && activeBidsCount > 0) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded bg-green-200 px-2.5 py-0.5 text-[12px] font-semibold text-green-900 ring-1 ring-green-300">
          <Bell className="size-3" />
          {activeBidsCount} Bid{activeBidsCount > 1 ? "s" : ""}
        </span>
      )
    }
    return null
  }

  const renderExpirationBanner = () => {
    if (status !== "ORDER_PENDING" || !expiresAt) return null

    const isExpired = (() => {
      if (typeof window === "undefined" || !expiresAtIso) return false
      const exp = new Date(expiresAtIso).getTime()
      return Date.now() >= exp
    })()

    const bannerClass = isExpired
      ? "border-red-200 bg-red-50 text-red-700"
      : "border-orange-200 bg-orange-50 text-orange-700"
    const label = isExpired
      ? "Expired: Order was not confirmed by"
      : "Urgent: Order will expire if not confirmed by"

    return (
      <div
        className={`mt-3 rounded-md border px-3 py-2 text-xs ${bannerClass}`}
      >
        {label} {expiresAt}.
      </div>
    )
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
            <Badge
              className={getOrderBadgeClass(effectiveStatus, activeBidsCount)}
            >
              {getOrderStatusText(effectiveStatus, activeBidsCount)}
            </Badge>
            {renderBidsIndicator()}
          </div>
        </div>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-4 text-sm text-muted-foreground">
        <div>
          <span className="font-medium">Delivery:</span> {deliveryDate}
        </div>
        <div>
          <span className="font-medium">Time Slot:</span>{" "}
          {deliveryTimeSlot
            ? `${deliveryTimeSlot.startTime}–${deliveryTimeSlot.endTime} ${deliveryTimeSlot.timezone}`
            : "N/A"}
        </div>
        <div>
          <span className="font-medium">Transport:</span>{" "}
          {hasOwnVehicle ? "Own Vehicle" : "Need Transport"}
        </div>
        <div>
          <span className="font-medium">Status:</span>{" "}
          {getOrderStatusText(effectiveStatus, activeBidsCount)}
        </div>
        {/* removed inline expires display to avoid duplication */}
      </div>

      <div className="flex items-center gap-2">
        <OrderActionButtons orderId={id} size="sm" />
      </div>

      {renderExpirationBanner()}
    </div>
  )
}
