"use client"

import { useMemo, useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Separator } from "@package/ui/separator"
import { ArrowLeft, CalendarCheck } from "lucide-react"
import { useParams, useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"
// Seller-only: implement own formatting helpers or reuse minimal neutral utils
import {
  getSellerContractById,
  getSellerContractStatusDisplay,
} from "@/lib/mock/seller/contracts"
import {
  formatDateConsistent,
  formatTimeSlot,
} from "@/lib/sellerStatusAndDateUtils/dateUtils"

import { ContractCalendar } from "./ContractCalendar"
import { SellerContractCancellationSection } from "./SellerContractCancellationSection"
import { SellerContractExtensionSection } from "./SellerContractExtensionSection"
import { SellerContractTrackingHistory } from "./SellerContractTrackingHistory"

type ContractStatus =
  | "PENDING_BID"
  | "BID_SENT"
  | "BUYER_COUNTER"
  | "ACTIVE"
  | "PAUSED"
  | "COMPLETED"
  | "CANCELLED"
  | "BID_ACCEPTED"

interface ContractDetailsGridProps {
  contract: {
    status: string
    deliveryFrequency: string
    timeSlot: { startTime: string; endTime: string; timezone?: string }
    hasOwnVehicle: boolean
    buyerName: string
    totalContractValue?: string
    totalOrderValue?: string
  }
  displayPricePerUnit: string
  formattedPeriod: string
  nextDeliveryDisplay: string
}

function ContractDetailsGrid({
  contract,
  displayPricePerUnit,
  formattedPeriod,
  nextDeliveryDisplay,
}: ContractDetailsGridProps) {
  return (
    <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
      {displayPricePerUnit && contract.status !== "PENDING_BID" && (
        <div>
          <span className="font-medium">Price per unit (per order):</span>{" "}
          {displayPricePerUnit}
        </div>
      )}
      {contract.totalOrderValue && contract.status !== "PENDING_BID" && (
        <div>
          <span className="font-medium">Order Value (per order):</span>{" "}
          {contract.totalOrderValue}
        </div>
      )}
      {contract.totalContractValue && contract.status !== "PENDING_BID" && (
        <div>
          <span className="font-medium">Total Contract Amount:</span>{" "}
          {contract.totalContractValue}
        </div>
      )}
      <div>
        <span className="font-medium">Frequency:</span>{" "}
        {contract.deliveryFrequency}
      </div>
      <div>
        <span className="font-medium">Time Slot:</span>{" "}
        {formatTimeSlot(contract.timeSlot)}
      </div>
      <div>
        <span className="font-medium">Period:</span> {formattedPeriod}
      </div>
      <div>
        <span className="font-medium">Next Delivery:</span>{" "}
        {nextDeliveryDisplay}
      </div>
      <div>
        <span className="font-medium">Transport:</span>{" "}
        {contract.hasOwnVehicle ? "Own Vehicle" : "Need Transport"}
      </div>
      <div>
        <span className="font-medium">Buyer:</span> {contract.buyerName}
      </div>
    </div>
  )
}

interface ContractActionButtonsProps {
  contract: {
    status: string
    id: string
  }
  showSchedule: boolean
  onToggleSchedule: () => void
  onViewBid: () => void
}

function ContractActionButtons({
  contract,
  showSchedule,
  onToggleSchedule,
  onViewBid,
}: ContractActionButtonsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" onClick={onToggleSchedule}>
        <CalendarCheck className="mr-2 size-4" />{" "}
        {showSchedule ? "Hide" : "View"} Schedule
      </Button>
      {(contract.status === "BID_SENT" ||
        contract.status === "BUYER_COUNTER") && (
        <Button
          className="relative border-green-600 bg-green-600 text-white hover:border-green-700 hover:bg-green-700"
          size="sm"
          onClick={onViewBid}
        >
          {contract.status === "BUYER_COUNTER" && (
            <span className="absolute -right-1 -top-1 inline-flex size-3 items-center justify-center rounded-full bg-red-600">
              <span className="sr-only">Counter offer received</span>
            </span>
          )}
          View bid
        </Button>
      )}
    </div>
  )
}

function DeliveryAddressCard({ address }: { address: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Delivery Address</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border p-3 text-sm text-muted-foreground">
          {address}
        </div>
      </CardContent>
    </Card>
  )
}

function SellerContractTrackingHistorySection({
  contract,
}: {
  contract: NonNullable<ReturnType<typeof getSellerContractById>>
}) {
  const status = (() => {
    switch (contract.status) {
      case "ACTIVE":
        return "CONTRACT_ACTIVE"
      case "PAUSED":
        return "CONTRACT_PAUSED"
      case "COMPLETED":
        return "CONTRACT_ENDED"
      case "CANCELLED":
        return "CONTRACT_CANCELLED"
      default:
        return "CONTRACT_PENDING"
    }
  })()

  const pendingLabel = (() => {
    switch (contract.status) {
      case "PENDING_BID":
      case "BID_SENT":
        return "Bid Sent"
      case "BUYER_COUNTER":
        return "🔥 Buyer's Counter Offer"
      default:
        return undefined
    }
  })()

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
        pendingLabel,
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

  const statusDisplay = getSellerContractStatusDisplay(
    (contract.status === "PENDING_BID"
      ? "BID_SENT"
      : contract.status) as ContractStatus
  )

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
    <div className="container mx-auto space-y-6 p-4">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 size-4" /> Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{contract.id}</h1>
          <p className="text-muted-foreground">Contract overview and orders</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SellerContractSummaryCard
            contract={contract}
            displayPricePerUnit={displayPricePerUnit}
            displayQuantity={displayQuantity}
            formattedPeriod={formattedPeriod}
            nextDeliveryDisplay={nextDeliveryDisplay}
            showSchedule={showSchedule}
            statusClassName={statusDisplay.className}
            statusLabel={statusDisplay.label}
            onToggleSchedule={() => setShowSchedule(!showSchedule)}
            onViewBid={() =>
              router.push(
                `/${locale}/seller/contracts/${contract.id}/negotiate`
              )
            }
          />

          {showSchedule && (
            <ScheduleCard
              onOpenOrder={(orderId: string) =>
                router.push(`/${locale}/seller/orders/${orderId}`)
              }
            />
          )}
        </div>

        <div className="space-y-6">
          <DeliveryAddressCard address={contract.buyerLocation} />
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
          contractStatus={
            contract.status === "ACTIVE" ? "CONTRACT_ACTIVE" : "CONTRACT_PAUSED"
          }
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

      {(contract.status === "ACTIVE" || contract.status === "BID_ACCEPTED") && (
        <SellerContractCancellationSection
          contractId={contract.id}
          status={
            contract.status === "ACTIVE"
              ? "CONTRACT_ACTIVE"
              : "CONTRACT_CONFIRMED"
          }
          onCancel={async () => {}}
        />
      )}
    </div>
  )
}

function SellerContractSummaryCard({
  contract,
  displayQuantity,
  statusClassName,
  statusLabel,
  displayPricePerUnit,
  formattedPeriod,
  nextDeliveryDisplay,
  showSchedule,
  onToggleSchedule,
  onViewBid,
}: {
  contract: NonNullable<ReturnType<typeof getSellerContractById>>
  displayQuantity: string
  statusClassName: string
  statusLabel: string
  displayPricePerUnit: string
  formattedPeriod: string
  nextDeliveryDisplay: string
  showSchedule: boolean
  onToggleSchedule: () => void
  onViewBid: () => void
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>
            {contract.productType} • {displayQuantity}
            <span className="ml-2 align-middle text-xs font-medium text-muted-foreground">
              (per order)
            </span>
          </span>
          <Badge className={statusClassName}>{statusLabel}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ContractDetailsGrid
          contract={contract}
          displayPricePerUnit={displayPricePerUnit}
          formattedPeriod={formattedPeriod}
          nextDeliveryDisplay={nextDeliveryDisplay}
        />
        <Separator />
        <ContractActionButtons
          contract={contract}
          showSchedule={showSchedule}
          onToggleSchedule={onToggleSchedule}
          onViewBid={onViewBid}
        />
      </CardContent>
    </Card>
  )
}

function ScheduleCard({
  onOpenOrder,
}: {
  onOpenOrder: (orderId: string) => void
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Contract Schedule</CardTitle>
      </CardHeader>
      <CardContent>
        <ContractCalendar orders={[]} onOpenOrder={onOpenOrder} />
      </CardContent>
    </Card>
  )
}
