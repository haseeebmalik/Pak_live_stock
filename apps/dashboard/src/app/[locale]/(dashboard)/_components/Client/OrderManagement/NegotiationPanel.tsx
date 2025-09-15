"use client"

import { useState } from "react"

import { $Enums } from "@package/db"
import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { formatCurrency, getCurrentRate } from "@package/utils"

//
import { BidCard } from "./BidCard"
import { BidDetails } from "./BidDetails"
import { CounterOfferPanel } from "./CounterOfferPanel"

type BidStatus = $Enums.BidStatus

type Bid = {
  id: string
  orderId: string
  farmName: string
  farmRating: number
  pricePerUnit: number
  totalAmount: number
  proposedDeliveryDate: string
  offersTransport: boolean
  fuelContributionRequest: number
  status: BidStatus
  bidAttemptNumber: number
  expiresAt: string
  createdAt: string
}

type OrderContext = {
  id: string
  productType: $Enums.FarmType
  subtype: string
  quantity: number
  unit: string
}

// Mock data with order context
const mockOrderContext: OrderContext = {
  id: "ORD-1023",
  productType: $Enums.FarmType.CHICKEN,
  subtype: "BROILER",
  quantity: 1200,
  unit: "kg",
}

const mockBids: Bid[] = [
  {
    id: "BID-5501",
    orderId: "ORD-1023",
    farmName: "Al-Noor Poultry Farm",
    farmRating: 4.8,
    pricePerUnit: 535,
    totalAmount: 642000,
    proposedDeliveryDate: "2025-09-12",
    offersTransport: true,
    fuelContributionRequest: 30,
    status: $Enums.BidStatus.PENDING,
    bidAttemptNumber: 1,
    expiresAt: "2025-09-10 16:30",
    createdAt: "2025-09-10T10:30:00Z",
  },
  {
    id: "BID-5499",
    orderId: "ORD-1023",
    farmName: "Green Valley Farms",
    farmRating: 4.6,
    pricePerUnit: 540,
    totalAmount: 648000,
    proposedDeliveryDate: "2025-09-13",
    offersTransport: false,
    fuelContributionRequest: 0,
    status: $Enums.BidStatus.PENDING,
    bidAttemptNumber: 2,
    expiresAt: "2025-09-10 17:45",
    createdAt: "2025-09-10T11:15:00Z",
  },
]

export function NegotiationPanel() {
  const [selectedBid, setSelectedBid] = useState<Bid | null>(mockBids[0])
  const [counterPrice, setCounterPrice] = useState<number[]>([530])
  const [counterFuel, setCounterFuel] = useState<number[]>([20])
  const [counterTransport, setCounterTransport] = useState<boolean>(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!selectedBid) return null

  // Get current market rate for comparison
  const currentMarketRate = getCurrentRate(
    mockOrderContext.productType,
    mockOrderContext.subtype
  )

  // Handle counter offer submission
  const handleSubmitCounterOffer = async () => {
    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    // Reset form
    setCounterPrice([selectedBid.pricePerUnit])
    setIsSubmitting(false)

    // TODO: Replace with toast notification
  }

  // Handle bid action
  const handleBidAction = async (action: "ACCEPT" | "REJECT") => {
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsSubmitting(false)

    // TODO: Replace with toast notification
    void action
  }

  return (
    <div className="space-y-6">
      <NegotiationHeaderCard
        currentMarketRate={currentMarketRate}
        orderContext={mockOrderContext}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <BidsList
          bids={mockBids}
          currentMarketRate={currentMarketRate}
          selectedBidId={selectedBid.id}
          onSelect={setSelectedBid}
        />

        <div className="space-y-6 lg:col-span-2">
          <BidDetails
            bid={selectedBid}
            currentMarketRate={currentMarketRate}
            isSubmitting={isSubmitting}
            orderContext={mockOrderContext}
            onBidAction={handleBidAction}
          />

          {selectedBid.status === $Enums.BidStatus.PENDING && (
            <CounterOfferPanel
              bid={selectedBid}
              counterFuel={counterFuel}
              counterPrice={counterPrice}
              counterTransport={counterTransport}
              currentMarketRate={currentMarketRate}
              isSubmitting={isSubmitting}
              orderContext={mockOrderContext}
              onFuelChange={setCounterFuel}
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
  orderContext: OrderContext
  currentMarketRate: number
}

function NegotiationHeaderCard({
  orderContext,
  currentMarketRate,
}: NegotiationHeaderCardProps) {
  return (
    <Card className="border-blue-200 bg-blue-50/30">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Negotiating for Order: {orderContext.id}</span>
          <Badge variant="outline">
            {orderContext.quantity} {orderContext.unit}{" "}
            {orderContext.productType} - {orderContext.subtype}
          </Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Order Status: PENDING - Review and respond to seller bids below
        </p>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Current Market Rate:</span>
          <span className="font-semibold text-green-600">
            {formatCurrency(currentMarketRate)} per {orderContext.unit}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

type BidsListProps = {
  bids: Bid[]
  selectedBidId: string | null
  currentMarketRate: number
  onSelect: (bid: Bid) => void
}

function BidsList({
  bids,
  selectedBidId,
  currentMarketRate,
  onSelect,
}: BidsListProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Bids Awaiting Response</h3>
      {bids.map((bid) => (
        <BidCard
          key={bid.id}
          bid={bid}
          currentMarketRate={currentMarketRate}
          isSelected={selectedBidId === bid.id}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}
