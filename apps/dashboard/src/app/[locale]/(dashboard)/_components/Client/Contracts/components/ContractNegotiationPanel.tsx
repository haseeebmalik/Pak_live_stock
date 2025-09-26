"use client"

import { useMemo, useState } from "react"

import { $Enums } from "@package/db"
import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"

import type { ContractBid as MockContractBid } from "@/lib/mock/contracts"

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
  const activeBids = useMemo(() => {
    const now = Date.now()
    return bids.filter((b) => {
      const isPending =
        b.status === $Enums.ContractBidStatus.CONTRACT_BID_PENDING
      const exp = new Date(b.expiresAt).getTime()
      const created = new Date(b.createdAt).getTime()
      return isPending && created < exp && now < exp
    })
  }, [bids])
  const [selectedBid, setSelectedBid] = useState<ContractBid | null>(
    activeBids[0] ?? null
  )
  const [counterPrice, setCounterPrice] = useState<number[]>([176])
  const [counterTransport, setCounterTransport] = useState<boolean>(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!contract || !selectedBid) return null

  const handleSubmitCounterOffer = async () => {
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setCounterPrice([selectedBid.pricePerUnit])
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
          selectedBidId={selectedBid.id}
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

          {selectedBid.status ===
            $Enums.ContractBidStatus.CONTRACT_BID_PENDING && (
            <ContractCounterOfferPanel
              bid={selectedBid}
              counterPrice={counterPrice}
              counterTransport={counterTransport}
              isSubmitting={isSubmitting}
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
}

function NegotiationHeaderCard({
  contractContext,
}: NegotiationHeaderCardProps) {
  return (
    <Card className="border-blue-200 bg-blue-50/30">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Negotiating for Contract: {contractContext.id}</span>
          <Badge variant="outline">
            {contractContext.quantityText} {contractContext.productType}
          </Badge>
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
            <span className="font-semibold">
              {contractContext.timeSlotText}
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
}

function BidsList({ bids, selectedBidId, onSelect }: BidsListProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Contract Bids Awaiting Response</h3>
      {bids.map((bid) => (
        <ContractBidCard
          key={bid.id}
          bid={bid}
          isSelected={selectedBidId === bid.id}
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
          <div className="font-medium">{contractContext.periodText}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Transport</div>
          <div className="font-medium">
            {contractContext.hasOwnVehicle ? "Own Vehicle" : "Need Transport"}
          </div>
        </div>

        <div>
          <div className="text-xs text-muted-foreground">Minimum Notice</div>
          <div className="font-medium">
            {contractContext.minimumNoticeDays} day(s) before delivery
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
