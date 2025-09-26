"use client"

import { useMemo } from "react"

import { Badge } from "@package/ui/badge"
import { Bell } from "lucide-react"

import type { $Enums } from "@package/db"

import { getBidsForContract } from "@/lib/mock/contracts"
import { getContractBadgeClass, getContractStatusText } from "@/lib/statusUtils"

import { ContractActionButtons } from "./ContractActionButtons"

export type ContractListItemProps = {
  id: string
  productType: $Enums.FarmType
  quantity: string
  pricePerUnit?: string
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
}

export function ContractListItem({
  id,
  productType,
  quantity,
  pricePerUnit,
  totalContractValue,
  status,
  deliveryFrequency,
  timeSlot,
  period,
  nextDelivery,
  ordersGenerated,
  expiresAt,
  expiresAtIso,
}: ContractListItemProps) {
  const isExpired = (() => {
    if (!expiresAtIso) return false
    const exp = new Date(expiresAtIso).getTime()
    return Date.now() >= exp
  })()
  const effectiveStatus: $Enums.ContractStatus =
    status === "CONTRACT_PENDING" && isExpired ? "CONTRACT_EXPIRED" : status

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
  return (
    <div className="rounded-lg border p-4 transition-colors hover:bg-gray-50/50">
      <div className="mb-3 flex items-start justify-between">
        <div>
          <h4 className="text-lg font-semibold">{id}</h4>
          <p className="text-sm text-muted-foreground">
            {productType} • {quantity}
          </p>
          {pricePerUnit &&
          effectiveStatus !== "CONTRACT_PENDING" &&
          effectiveStatus !== "CONTRACT_EXPIRED" ? (
            <p className="text-xs text-blue-600">Price: {pricePerUnit}</p>
          ) : null}
        </div>
        <div className="text-right">
          {totalContractValue &&
          effectiveStatus !== "CONTRACT_PENDING" &&
          effectiveStatus !== "CONTRACT_EXPIRED" ? (
            <p className="text-lg font-bold">{totalContractValue}</p>
          ) : null}
          <div className="flex items-center justify-end gap-2">
            <Badge
              className={getContractBadgeClass(
                effectiveStatus,
                activeBidsCount
              )}
            >
              {getContractStatusText(effectiveStatus, activeBidsCount)}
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
          <span className="font-medium">Time Slot:</span> {timeSlot}
        </div>
        <div>
          <span className="font-medium">Period:</span> {period}
        </div>
        <div>
          <span className="font-medium">Next Delivery:</span> {nextDelivery}
        </div>
        <div>
          <span className="font-medium">Orders Generated:</span>{" "}
          {ordersGenerated}
        </div>
        <div>
          <span className="font-medium">Status:</span>{" "}
          {getContractStatusText(effectiveStatus, activeBidsCount)}
        </div>
      </div>

      <ContractActionButtons contractId={id} size="sm" />

      {status === "CONTRACT_PENDING" && expiresAt
        ? (() => {
            const bannerClass = isExpired
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-orange-200 bg-orange-50 text-orange-700"
            const label = isExpired
              ? "Expired: Contract was not confirmed by"
              : "Urgent: Contract will expire if not confirmed by"
            return (
              <div
                className={`mt-3 rounded-md border px-3 py-2 text-xs ${bannerClass}`}
              >
                {label} {expiresAt}.
              </div>
            )
          })()
        : null}
    </div>
  )
}
