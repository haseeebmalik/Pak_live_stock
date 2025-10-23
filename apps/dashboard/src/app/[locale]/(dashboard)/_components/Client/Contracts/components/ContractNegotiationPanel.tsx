"use client"

import { useMemo, useState } from "react"

import { $Enums } from "@package/db"
import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"

import type { ContractBid as MockContractBid } from "@/lib/mock/contracts"

import {
  formatPeriodRangeString,
  formatTimeSlotString,
  getContractBadgeClass,
  getContractStatusText,
  getEffectiveContractStatus,
  isContractBidExpired,
} from "@/lib/buyerStatusAndDateUtils"
import { getBidsForContract, getContractById } from "@/lib/mock/contracts"

import { ContractBidCard } from "./ContractBidCard"
import { ContractBidDetails } from "./ContractBidDetails"
import { ContractCounterOfferPanel } from "./ContractCounterOfferPanel"

// Fuel/date negotiation removed from schema – UI simplified

type ContractBid = MockContractBid

type ContractContext = {
  id: string
  productType: $Enums.FarmType
  quantityText: string
  deliveryLocation?: string
  deliveryFrequency?: $Enums.DeliveryFrequency
  timeSlotText?: string
  periodText?: string
  hasOwnVehicle?: boolean
  minimumNoticeDays?: number
}

export function ContractNegotiationPanel({
  contractId,
}: {
  contractId: string
}) {
  // Load contract and bids from centralized mocks
  const contract = getContractById(contractId)
  const bids = useMemo(() => getBidsForContract(contractId), [contractId])
  const { effectiveStatus, activeBids } = useMemo(() => {
    const status = contract?.status ?? $Enums.ContractStatus.CONTRACT_PENDING
    const expiresAtIso = contract?.expiresAt
    const endDateIso = contract?.endDate
    const extensionEndDateIso = (
      contract as { extensionEndDate?: string } | null | undefined
    )?.extensionEndDate
    const eff = getEffectiveContractStatus(status, expiresAtIso, {
      currentEndDateIso: endDateIso,
      extensionEndDateIso,
    })

    if (eff !== $Enums.ContractStatus.CONTRACT_PENDING) {
      return { effectiveStatus: eff, activeBids: [] as ContractBid[] }
    }

    const filtered = bids.filter((b) => {
      const isPending =
        b.status === $Enums.ContractBidStatus.CONTRACT_BID_PENDING
      const notExpired = !isContractBidExpired(b.expiresAt, b.createdAt)
      return isPending && notExpired
    })
    return { effectiveStatus: eff, activeBids: filtered }
  }, [bids, contract])
  const [selectedBid, setSelectedBid] = useState<ContractBid | null>(
    activeBids[0] ?? null
  )
  const [counterPrice, setCounterPrice] = useState<number[]>([176])
  const [counterTransport, setCounterTransport] = useState<boolean>(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!contract) return null

  const handleSubmitCounterOffer = async () => {
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    if (selectedBid) {
      setCounterPrice([selectedBid.pricePerUnit])
    }
    setIsSubmitting(false)
  }

  const handleBidAction = async () => {
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsSubmitting(false)
  }

  return (
    <div className="space-y-6">
      <NegotiationHeaderCard
        effectiveStatus={effectiveStatus}
        contractContext={{
          id: contract.id,
          productType: contract.productType,
          quantityText: String(contract.quantity),
          deliveryLocation: contract.address,
          deliveryFrequency: contract.deliveryFrequency,
          timeSlotText: contract.timeSlot,
          periodText: contract.period,
          hasOwnVehicle: contract.hasOwnVehicle,
          minimumNoticeDays: 1,
        }}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <BidsList
          bids={activeBids}
          productType={contract.productType}
          quantityText={String(contract.quantity)}
          selectedBidId={selectedBid?.id ?? null}
          onSelect={setSelectedBid}
        />

        <div className="space-y-6 lg:col-span-2">
          {selectedBid ? (
            <ContractBidDetails
              bid={selectedBid}
              isSubmitting={isSubmitting}
              contractContext={{
                id: contract.id,
                productType: contract.productType,
                quantityText: String(contract.quantity),
              }}
              onBidAction={handleBidAction}
            />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>No active bids</CardTitle>
              </CardHeader>
            </Card>
          )}

          {selectedBid &&
            selectedBid.status ===
              $Enums.ContractBidStatus.CONTRACT_BID_PENDING && (
              <ContractCounterOfferPanel
                bid={selectedBid}
                counterPrice={counterPrice}
                counterTransport={counterTransport}
                isSubmitting={isSubmitting}
                unitLabel={(function () {
                  switch (contract.productType) {
                    case "CHICKEN":
                      return "kg"
                    case "EGG":
                      return "dozen"
                    case "MILK":
                      return "liter"
                    default:
                      return "unit"
                  }
                })()}
                onPriceChange={setCounterPrice}
                onSubmit={handleSubmitCounterOffer}
                onTransportChange={setCounterTransport}
              />
            )}
        </div>
      </div>
    </div>
  )
}

type NegotiationHeaderCardProps = {
  contractContext: ContractContext
  effectiveStatus: $Enums.ContractStatus
}

function NegotiationHeaderCard({
  contractContext,
  effectiveStatus,
}: NegotiationHeaderCardProps) {
  // Format time slot using centralized utility
  const formattedTimeSlot = useMemo(
    () => formatTimeSlotString(contractContext.timeSlotText),
    [contractContext.timeSlotText]
  )

  return (
    <Card className="border-blue-200 bg-blue-50/30">
      <CardHeader>
        <CardTitle className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span>Negotiating for Contract: {contractContext.id}</span>
          <div className="flex flex-row items-start gap-2 sm:flex-col sm:items-end sm:gap-2">
            <Badge
              className={`rounded-full border-2 px-3 py-1 text-xs font-medium sm:px-4 sm:py-2 sm:text-sm ${getContractBadgeClass(effectiveStatus)}`}
              variant="outline"
            >
              {getContractStatusText(effectiveStatus)}
            </Badge>
            <div className="rounded-full border border-indigo-500/30 bg-gradient-to-r from-indigo-500 to-blue-600 px-3 py-1 text-white shadow-md sm:px-4 sm:py-2">
              <div className="flex items-baseline justify-center gap-1 leading-none">
                <span className="text-sm font-bold sm:text-base">
                  {contractContext.quantityText}
                </span>
                <span className="text-[10px] uppercase tracking-wide opacity-95 sm:text-xs">
                  {contractContext.productType}
                </span>
                <span className="text-[10px] uppercase tracking-wide opacity-75 sm:text-xs">
                  /order
                </span>
              </div>
            </div>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Frequency</span>
            <span className="font-semibold">
              {contractContext.deliveryFrequency}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Time Slot</span>
            <span className="font-semibold">{formattedTimeSlot}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Period</span>
            <span className="font-semibold">
              {formatPeriodRangeString(contractContext.periodText)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Transport</span>
            <span className="font-semibold">
              {contractContext.hasOwnVehicle
                ? "Buyer provides transport"
                : "Seller provides transport"}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

type BidsListProps = {
  bids: ContractBid[]
  selectedBidId: string | null
  onSelect: (bid: ContractBid) => void
  productType: $Enums.FarmType
  quantityText: string
}

function BidsList({
  bids,
  selectedBidId,
  onSelect,
  productType,
  quantityText,
}: BidsListProps) {
  const getUnitForProductType = (productType: $Enums.FarmType): string => {
    switch (productType) {
      case "CHICKEN":
        return "kg"
      case "EGG":
        return "dozen"
      case "MILK":
        return "liter"
      default:
        return "unit"
    }
  }
  const unitLabel = getUnitForProductType(productType)
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Contract Bids Awaiting Response</h3>
      {bids.map((bid) => (
        <ContractBidCard
          key={bid.id}
          bid={bid}
          isSelected={selectedBidId === bid.id}
          quantityText={quantityText}
          unitLabel={unitLabel}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}
