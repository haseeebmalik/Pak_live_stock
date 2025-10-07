"use client"

import { useMemo } from "react"

import { Badge } from "@package/ui/badge"
import { Bell } from "lucide-react"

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
import { getBidsForContract } from "@/lib/mock/contracts"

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
  bidsCount?: number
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

  // Compute active bids count dynamically from mock, matching KPI logic
  const activeBidsCount = useMemo(() => {
    try {
      const bids = getBidsForContract(id)
      const now = Date.now()
      const contractExpired = expiresAtIso
        ? new Date(expiresAtIso).getTime() <= now
        : false
      if (contractExpired) return 0
      return bids.filter((b) => {
        const isPending = b.status === "CONTRACT_BID_PENDING"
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
          {/* Hide per-order price details to keep list concise; available on detail page */}
        </div>
        <div className="text-right">
          {totalContractValue &&
          effectiveStatus !== "CONTRACT_PENDING" &&
          effectiveStatus !== "CONTRACT_EXPIRED" ? (
            <p className="text-lg font-bold">{totalContractValue}</p>
          ) : null}
          <div className="flex items-center justify-end gap-2">
            <Badge className={getContractBadgeClass(effectiveStatus)}>
              {getContractStatusText(effectiveStatus)}
            </Badge>
            {effectiveStatus === "CONTRACT_PENDING" && activeBidsCount > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded bg-green-200 px-2.5 py-0.5 text-[12px] font-semibold text-green-900 ring-1 ring-green-300">
                <Bell className="size-3" />
                {activeBidsCount} Bid{activeBidsCount > 1 ? "s" : ""}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-4 text-sm text-muted-foreground">
        <div>
          <span className="font-medium">Frequency:</span> {deliveryFrequency}
        </div>
        <div>
          <span className="font-medium">Time Slot:</span> {formattedTimeSlot}
        </div>
        <div>
          <span className="font-medium">Period:</span> {formattedPeriod}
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
          <span className="font-medium">Status:</span>{" "}
          {getContractStatusText(effectiveStatus)}
        </div>
      </div>

      <ContractActionButtons contractId={id} size="sm" />

      {status === "CONTRACT_PENDING" && expiresAtIso
        ? (() => {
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
          })()
        : null}
    </div>
  )
}
