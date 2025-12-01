"use client"

import { useMemo } from "react"

import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Bell, Calendar, Clock, Package, TrendingUp } from "lucide-react"

import type { $Enums } from "@package/db"

import {
  formatDate,
  formatDateTime,
  formatPeriodRangeString,
  formatTimeSlotString,
  getContractBadgeClass,
  getContractExpirationBanner,
  getContractStatusText,
  getEffectiveContractStatus,
} from "@/lib/buyerStatusAndDateUtils"
import { getOffersForContract } from "@/lib/mock/contracts"

import { ContractActionButtons } from "./ContractActionButtons"

export type ContractListItemProps = {
  id: string
  productType: $Enums.FarmType
  quantity: string
  pricePerUnit?: string
  totalOrderValue?: string
  totalContractValue?: string
  status: $Enums.ContractStatus
  deliveryFrequency: $Enums.DeliveryFrequency
  timeSlot: string
  period: string
  nextDelivery: string
  ordersGenerated: number
  offersCount?: number
  expiresAt?: string
  expiresAtIso?: string
  // Dates for effective end detection
  endDateIso?: string
  extensionEndDateIso?: string
}

export function ContractListItem({
  id,
  productType,
  quantity,
  totalContractValue,
  status,
  deliveryFrequency,
  timeSlot,
  period,
  nextDelivery,
  ordersGenerated,
  expiresAt,
  expiresAtIso,
  endDateIso,
  extensionEndDateIso,
}: ContractListItemProps) {
  const effectiveStatus = getEffectiveContractStatus(status, expiresAtIso, {
    currentEndDateIso: endDateIso,
    extensionEndDateIso,
  })

  const nextDeliveryDisplay = useMemo(() => {
    if (effectiveStatus === "CONTRACT_EXPIRED") return "N/A"
    if (effectiveStatus === "CONTRACT_PENDING") return "Awaiting confirmation"
    // If nextDelivery looks like YYYY-MM-DD, format it to MM/dd/yyyy
    if (/^\d{4}-\d{2}-\d{2}$/.test(nextDelivery)) {
      return formatDate(nextDelivery)
    }
    return nextDelivery
  }, [effectiveStatus, nextDelivery])

  // Compute active offers count dynamically from mock, matching KPI logic
  const activeOffersCount = useMemo(() => {
    try {
      const offers = getOffersForContract(id)
      const now = Date.now()
      const contractExpired = expiresAtIso
        ? new Date(expiresAtIso).getTime() <= now
        : false
      if (contractExpired) return 0
      return offers.filter((b) => {
        const isPending = b.status === "CONTRACT_OFFER_PENDING"
        const created = new Date(b.createdAt).getTime()
        const expires = new Date(b.expiresAt).getTime()
        const hasValidWindow = created < expires && now < expires
        return isPending && hasValidWindow
      }).length
    } catch {
      return 0
    }
  }, [id, expiresAtIso])

  // Centralized time slot formatting to show AM/PM consistently
  const formattedTimeSlot = useMemo(
    () => formatTimeSlotString(timeSlot),
    [timeSlot]
  )

  // Centralized period formatting (YYYY-MM-DD → YYYY-MM-DD to MM/dd/yyyy → MM/dd/yyyy)
  const formattedPeriod = useMemo(
    () => formatPeriodRangeString(period),
    [period]
  )
  const renderTotalValue = () => {
    if (
      totalContractValue &&
      effectiveStatus !== "CONTRACT_PENDING" &&
      effectiveStatus !== "CONTRACT_EXPIRED"
    ) {
      return <p className="text-lg font-bold">{totalContractValue}</p>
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
                className={`shrink-0 text-xs ${getContractBadgeClass(effectiveStatus)}`}
              >
                {getContractStatusText(effectiveStatus)}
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
                <TrendingUp className="size-3 sm:size-4" />
                <span className="truncate">{ordersGenerated} orders</span>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            {renderTotalValue()}
            {effectiveStatus === "CONTRACT_PENDING" &&
              activeOffersCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded bg-green-200 px-2.5 py-0.5 text-[12px] font-semibold text-green-900 ring-1 ring-green-300">
                  <Bell className="size-3" />
                  {activeOffersCount} Offer{activeOffersCount > 1 ? "s" : ""}
                </span>
              )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 pt-0">
        {/* Schedule Information - Enhanced Display */}
        <div className="mb-3 space-y-3">
          <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-3">
            <div className="mb-2 flex items-center gap-2">
              <Clock className="size-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-900">
                Delivery Schedule
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-blue-800">
                <span className="font-medium">Frequency:</span>
                <span>{deliveryFrequency}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-blue-800">
                <span className="font-medium">Time Slot:</span>
                <span>{formattedTimeSlot}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-blue-800">
                <span className="font-medium">Period:</span>
                <span>{formattedPeriod}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-blue-800">
                <Calendar className="size-4" />
                <span className="font-medium">Next Delivery:</span>
                <span>{nextDeliveryDisplay}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex gap-2">
          <ContractActionButtons contractId={id} size="sm" />
        </div>

        {/* Expiration banner */}
        {status === "CONTRACT_PENDING" &&
          expiresAtIso &&
          (() => {
            const banner = getContractExpirationBanner(
              effectiveStatus,
              expiresAt,
              expiresAtIso
            )
            if (!banner) return null
            return (
              <div
                className={`mt-3 rounded-md border px-3 py-2 text-xs ${banner.bannerClass}`}
              >
                {banner.label} {formatDateTime(expiresAtIso)}.
              </div>
            )
          })()}
      </CardContent>
    </Card>
  )
}
