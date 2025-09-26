"use client"

import { useEffect, useMemo, useState } from "react"

import { $Enums } from "@package/db"
import { Badge } from "@package/ui/badge"
import { Card, CardHeader, CardTitle } from "@package/ui/card"
import { useParams } from "next/navigation"

import { getBidsForOrder, getOrderById } from "@/lib/mock/orders"

//
import { BidCard } from "./BidCard"
import { BidDetails } from "./BidDetails"
import { CounterOfferPanel } from "./CounterOfferPanel"

// ... existing code ...

type Bid = ReturnType<typeof getBidsForOrder>[number]

type OrderContext = {
  id: string
  productType: $Enums.FarmType
  subtype: string
  quantity: number
  unit: string
}

function useOrderContext(): { order: OrderContext | null; bids: Bid[] } {
  const params = useParams<{ orderId: string }>()
  const orderId = params.orderId
  if (!orderId) return { order: null, bids: [] }
  const orderDetails = getOrderById(orderId)
  if (!orderDetails) return { order: null, bids: [] }
  let unit = "kg"
  if (orderDetails.productType === "EGG") {
    unit = "dozen"
  } else if (orderDetails.productType === "MILK") {
    unit = "liters"
  }
  // Parse quantity number from display string if possible; fallback to heuristic
  const qtyMatch = orderDetails.quantity.match(/\d+[\d,]*/)
  const qty = qtyMatch ? parseInt(qtyMatch[0].replace(/,/g, "")) : 0
  const order: OrderContext = {
    id: orderDetails.id,
    productType: orderDetails.productType,
    subtype: orderDetails.subtype,
    quantity: qty,
    unit,
  }
  const bids = getBidsForOrder(orderId)
  return { order, bids }
}

export function NegotiationPanel() {
  const { order, bids } = useOrderContext()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const activeBids = useMemo(() => {
    if (!mounted) return []
    const now = Date.now()

    // Check if the order itself has expired
    const orderDetails = order ? getOrderById(order.id) : null
    const orderExpired = orderDetails?.expiresAt
      ? new Date(orderDetails.expiresAt).getTime() <= now
      : false

    if (orderExpired) return []

    return bids.filter((b) => {
      const isPending = b.status === $Enums.BidStatus.BID_PENDING
      const created = new Date(b.createdAt).getTime()
      const expires = new Date(b.expiresAt).getTime()
      const inWindow = created < expires && now < expires
      return isPending && inWindow
    })
  }, [mounted, bids, order])
  const [selectedBid, setSelectedBid] = useState<Bid | null>(null)

  // Update selectedBid when activeBids changes
  useEffect(() => {
    if (activeBids.length > 0 && !selectedBid) {
      setSelectedBid(activeBids[0])
    }
  }, [activeBids, selectedBid])
  const [counterPrice, setCounterPrice] = useState<number[]>([530])
  const [counterTransport, setCounterTransport] = useState<boolean>(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!order || !selectedBid) return null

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
  const handleBidAction = async () => {
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsSubmitting(false)

    // TODO: Replace with toast notification and use action parameter
    // Example: toast.success(`Bid ${action.toLowerCase()}ed successfully`)
  }

  return (
    <div className="space-y-6">
      <NegotiationHeaderCard orderContext={order} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <BidsList
          bids={activeBids}
          selectedBidId={selectedBid.id}
          onSelect={setSelectedBid}
        />

        <div className="space-y-6 lg:col-span-2">
          <BidDetails
            bid={selectedBid}
            isSubmitting={isSubmitting}
            orderContext={order}
            onBidAction={handleBidAction}
          />

          {selectedBid.status === $Enums.BidStatus.BID_PENDING && (
            <CounterOfferPanel
              bid={selectedBid}
              counterPrice={counterPrice}
              counterTransport={counterTransport}
              isSubmitting={isSubmitting}
              orderContext={order}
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
}

function NegotiationHeaderCard({ orderContext }: NegotiationHeaderCardProps) {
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
    </Card>
  )
}

type BidsListProps = {
  bids: Bid[]
  selectedBidId: string | null
  onSelect: (bid: Bid) => void
}

function BidsList({ bids, selectedBidId, onSelect }: BidsListProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Bids Awaiting Response</h3>
      {bids.map((bid) => (
        <BidCard
          key={bid.id}
          bid={bid}
          isSelected={selectedBidId === bid.id}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}
