"use client"

import { useMemo, useState } from "react"

import { $Enums } from "@package/db"
import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"

import type { ContractBid as MockContractBid } from "@/lib/mock/contracts"

import {
  formatPeriodRangeString,
  formatTimeSlotString,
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
  deliveryAddress?: string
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
          deliveryAddress: contract.address,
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
          selectedBidId={selectedBid?.id ?? null}
          onSelect={setSelectedBid}
        />

        <div className="space-y-6 lg:col-span-2">
          <ContractInfoCard
            contractContext={{
              id: contract.id,
              productType: contract.productType,
              quantityText: String(contract.quantity),
              deliveryAddress: contract.address,
              deliveryFrequency: contract.deliveryFrequency,
              timeSlotText: contract.timeSlot,
              periodText: contract.period,
              hasOwnVehicle: contract.hasOwnVehicle,
              minimumNoticeDays: 1,
            }}
          />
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
        <CardTitle className="flex items-center justify-between">
          <span>Negotiating for Contract: {contractContext.id}</span>
          <Badge variant="outline">
            {contractContext.quantityText} {contractContext.productType}
            <span className="ml-2 align-middle text-[10px] font-medium text-muted-foreground">
              (per order)
            </span>
          </Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Contract Status: {getContractStatusText(effectiveStatus)}
        </p>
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
}

function BidsList({
  bids,
  selectedBidId,
  onSelect,
  productType,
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
          unitLabel={unitLabel}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}

type ContractInfoCardProps = {
  contractContext: ContractContext
}

function ContractInfoCard({ contractContext }: ContractInfoCardProps) {
  // Format period using centralized utility
  const formattedPeriod = useMemo(
    () => formatPeriodRangeString(contractContext.periodText),
    [contractContext.periodText]
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Contract Information</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <div className="text-xs text-muted-foreground">Delivery Address</div>
          <div className="font-medium">{contractContext.deliveryAddress}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Schedule</div>
          <div className="font-medium">{formattedPeriod}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Transport</div>
          <div className="font-medium">
            {contractContext.hasOwnVehicle ? "Own Vehicle" : "Need Transport"}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
