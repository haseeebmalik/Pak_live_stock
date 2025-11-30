"use client"

import { useMemo, useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
// import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { ArrowLeft, CalendarCheck } from "lucide-react"
import { useParams, useRouter } from "next/navigation"

import type { SellerContractStatus } from "@/lib/sellerStatusAndDateUtils/statusUtils"

import { useLocale } from "@/hooks/useLocale"
// Seller-only: implement own formatting helpers or reuse minimal neutral utils
import {
  getSellerContractById,
  getSellerContractStatusDisplay,
} from "@/lib/mock/seller/contracts"
import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"

// import { ContractCalendar } from "./ContractCalendar"
import { DeliveryAddressCard } from "./DeliveryAddressCard"
import { ScheduleCard } from "./ScheduleCard"
import { SellerContractCancellationSection } from "./SellerContractCancellationSection"
import { SellerContractExtensionSection } from "./SellerContractExtensionSection"
import { SellerContractSummaryCard } from "./SellerContractSummaryCard"
import { SellerContractTrackingHistory } from "./SellerContractTrackingHistory"

// BuyerInfoSection moved into DeliveryAddressCard file

// Removed unused ContractDetailsGrid to satisfy no-unused-vars

interface ContractActionButtonsProps {
  contract: {
    status: string
    id: string
  }
  showSchedule: boolean
  onToggleSchedule: () => void
  onViewOffer: () => void
}

function ContractActionButtons({
  contract,
  showSchedule,
  onToggleSchedule,
  onViewOffer,
}: ContractActionButtonsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {(contract.status === "OFFER_SENT" ||
        contract.status === "BUYER_COUNTER") && (
        <Button
          className="relative border-green-600 bg-green-600 text-white hover:border-green-700 hover:bg-green-700"
          size="sm"
          onClick={onViewOffer}
        >
          {contract.status === "BUYER_COUNTER" && (
            <span className="absolute -right-1 -top-1 inline-flex size-3 items-center justify-center rounded-full bg-red-600">
              <span className="sr-only">Counter offer received</span>
            </span>
          )}
          View offer
        </Button>
      )}
      <Button size="sm" variant="outline" onClick={onToggleSchedule}>
        <CalendarCheck className="mr-2 size-4" />{" "}
        {showSchedule ? "Hide" : "View Schedule Orders"}
      </Button>
    </div>
  )
}

// DeliveryAddressCard moved to its own file

function SellerContractTrackingHistorySection({
  contract,
}: {
  contract: NonNullable<ReturnType<typeof getSellerContractById>>
}) {
  const status = contract.status as SellerContractStatus // Use the original seller status directly

  // Removed unused pendingLabel to satisfy no-unused-vars

  const timeline = {
    createdAt: new Date(contract.createdAt).toISOString(),
    confirmedAt: (contract as { confirmedAtIso?: string }).confirmedAtIso,
    activatedAt: (contract as { activatedAtIso?: string }).activatedAtIso,
  }

  const endDate = contract.period.split("→")[1]?.trim() || undefined

  return (
    <SellerContractTrackingHistory
      tracking={{
        contractId: contract.id,
        status,
        timeline,
        endDate,
      }}
    />
  )
}

export function SellerContractDetail() {
  const router = useRouter()
  const params = useParams() as { contractId?: string }
  const { locale } = useLocale()
  const [showSchedule, setShowSchedule] = useState(false)

  const contractId = params.contractId ?? "SCON-2001"
  const contract = useMemo(
    () => getSellerContractById(contractId),
    [contractId]
  )

  const displayQuantity = useMemo(() => {
    if (!contract) return ""
    // Normalize unit presentation: use dozen for eggs; kg and liter remain
    if (contract.productType !== "EGG") return contract.quantity
    // Expect patterns like "5,000 eggs/week" or "3000 eggs/day"
    const match = contract.quantity.match(/([\d,.]+)\s+eggs\/(\w+)/i)
    if (!match) return contract.quantity
    const rawCount = parseFloat(match[1].replace(/,/g, ""))
    if (!isFinite(rawCount)) return contract.quantity
    const period = match[2]
    const dozen = rawCount / 12
    const dozenFormatted =
      dozen % 1 === 0
        ? dozen.toLocaleString("en-US")
        : dozen.toLocaleString("en-US", { maximumFractionDigits: 1 })
    return `${dozenFormatted} dozen/${period}`
  }, [contract])

  const displayPricePerUnit = useMemo(() => {
    if (!contract) return ""
    if (contract.productType !== "EGG") return contract.pricePerUnit
    // Convert PKR X/egg -> PKR (X*12)/dozen
    const m = (contract.pricePerUnit || "").match(
      /(PKR)\s*([\d,.]+)\s*\/\s*egg/i
    )
    if (!m) return contract.pricePerUnit
    const currency = m[1]
    const perEgg = parseFloat(m[2].replace(/,/g, ""))
    if (!isFinite(perEgg)) return contract.pricePerUnit
    const perDozen = perEgg * 12
    const value =
      perDozen % 1 === 0
        ? perDozen.toLocaleString("en-US")
        : perDozen.toLocaleString("en-US", { maximumFractionDigits: 0 })
    return `${currency} ${value}/dozen`
  }, [contract])

  if (!contract) {
    return (
      <div className="container mx-auto space-y-6 p-4">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 size-4" /> Back
        </Button>
        <p className="text-muted-foreground">Contract not found.</p>
      </div>
    )
  }

  const rawStatus = (contract as { status: string }).status
  const statusForDisplay = (
    rawStatus === "PENDING_OFFER" || rawStatus === "OFFER_SUBMITTED"
      ? "OFFER_SENT"
      : contract.status
  ) as Parameters<typeof getSellerContractStatusDisplay>[0]

  const statusDisplay = getSellerContractStatusDisplay(statusForDisplay)

  const nextDeliveryDisplay = /^\d{4}-\d{2}-\d{2}$/.test(contract.nextDelivery)
    ? formatDateConsistent(contract.nextDelivery)
    : contract.nextDelivery

  const formattedPeriod = (() => {
    const m = (contract.period || "").match(
      /^(\d{4}-\d{2}-\d{2})\s*→\s*(\d{4}-\d{2}-\d{2})$/
    )
    if (!m) return contract.period
    const [, start, end] = m
    return `${formatDateConsistent(start)} → ${formatDateConsistent(end)}`
  })()

  return (
    <div className="container mx-auto max-w-full space-y-6 overflow-x-hidden p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 size-4" /> Back
        </Button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <h1 className="truncate text-xl font-bold sm:text-2xl">
              {contract.id}
            </h1>
            <Badge className={`${statusDisplay.className} mb-2 w-fit shrink-0`}>
              {statusDisplay.label}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground sm:text-base">
            Contract overview and orders
          </p>
        </div>
      </div>

      {/* Action buttons placed directly under the status header */}
      <div className="flex flex-wrap gap-2">
        <ContractActionButtons
          contract={contract}
          showSchedule={showSchedule}
          onToggleSchedule={() => setShowSchedule(!showSchedule)}
          onViewOffer={() =>
            router.push(`/${locale}/seller/contracts/${contract.id}/negotiate`)
          }
        />
      </div>

      {showSchedule && (
        <ScheduleCard
          onOpenOrder={(orderId: string) =>
            router.push(`/${locale}/seller/orders/${orderId}`)
          }
        />
      )}

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SellerContractSummaryCard
            className="h-full"
            contract={contract}
            displayPricePerUnit={displayPricePerUnit}
            displayQuantity={displayQuantity}
            formattedPeriod={formattedPeriod}
            nextDeliveryDisplay={nextDeliveryDisplay}
            onViewOffer={() =>
              router.push(
                `/${locale}/seller/contracts/${contract.id}/negotiate`
              )
            }
          />

          {/* Schedule moved to top under buttons */}
        </div>

        <div className="space-y-6">
          <DeliveryAddressCard
            address={contract.buyerLocation}
            buyerName={contract.buyerName}
            buyerPhone={contract.buyerPhone}
            className="h-full"
            contractStatus={contract.status}
          />
        </div>
      </div>

      <SellerContractTrackingHistorySection contract={contract} />

      {(contract.status === "ACTIVE" || contract.status === "PAUSED") && (
        <SellerContractExtensionSection
          isExtendable={true}
          maxExtensionDays={30}
          contractEndDate={
            contract.period.split("→")[1]?.trim() || new Date().toISOString()
          }
          contractStatus={(() => {
            // Hide extension if final end-by-date has passed
            const endStr = contract.period.split("→")[1]?.trim()
            const endIso = endStr
              ? new Date(`${endStr}T23:59:59.999Z`).toISOString()
              : undefined
            const ended = endIso
              ? Date.now() >= new Date(endIso).getTime()
              : false
            if (ended) return "CONTRACT_ENDED" as const
            return contract.status === "ACTIVE"
              ? ("CONTRACT_ACTIVE" as const)
              : ("CONTRACT_PAUSED" as const)
          })()}
          lastOrderDeliveryDate={(() => {
            // Buyer logic requires lastOrderDeliveryDate to compute the 24h deadline.
            // Use end of "period" as the last delivery if not explicitly provided.
            const end = contract.period.split("→")[1]?.trim()
            return end ? new Date(end).toISOString() : new Date().toISOString()
          })()}
          onRequestExtension={async () => Promise.resolve()}
          onRespondToExtension={async () => Promise.resolve()}
        />
      )}

      {(contract.status === "ACTIVE" ||
        contract.status === "OFFER_ACCEPTED") && (
        <SellerContractCancellationSection
          contractId={contract.id}
          status={(() => {
            // Disable cancel if the final end date is already passed
            const endStr = contract.period.split("→")[1]?.trim()
            const endIso = endStr
              ? new Date(`${endStr}T23:59:59.999Z`).toISOString()
              : undefined
            const ended = endIso
              ? Date.now() >= new Date(endIso).getTime()
              : false
            if (ended) return "CONTRACT_ENDED" as const
            return contract.status === "ACTIVE"
              ? ("CONTRACT_ACTIVE" as const)
              : ("CONTRACT_CONFIRMED" as const)
          })()}
          onCancel={async () => {}}
        />
      )}
    </div>
  )
}

// SellerContractSummaryCard moved to its own file

// ScheduleCard moved to its own file
