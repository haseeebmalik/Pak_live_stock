"use client"

import { useEffect, useMemo, useState } from "react"

import { $Enums } from "@package/db"
import { Badge } from "@package/ui/badge"
import { Card, CardHeader, CardTitle } from "@package/ui/card"
import { useParams } from "next/navigation"

import {
  formatDate,
  formatTimeSlotString,
  getActiveBidsCount,
  getEffectiveOrderStatus,
  getOrderStatusText,
  isBidExpired,
} from "@/lib/buyerStatusAndDateUtils"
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
  deliveryDate?: string
  deliveryTimeSlot?: { startTime: string; endTime: string; timezone: string }
  hasOwnVehicle?: boolean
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
    deliveryDate: orderDetails.deliveryDate,
    deliveryTimeSlot: orderDetails.deliveryTimeSlot,
    hasOwnVehicle: orderDetails.hasOwnVehicle,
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

  const { effectiveStatus, activeBids } = useMemo(() => {
    if (!mounted || !order)
      return {
        effectiveStatus: null as null | $Enums.OrderStatus,
        activeBids: [] as Bid[],
      }

    const orderDetails = getOrderById(order.id)
    const status = orderDetails?.status ?? $Enums.OrderStatus.ORDER_PENDING
    const expiresAtIso = orderDetails?.expiresAt
    const eff = getEffectiveOrderStatus(status, expiresAtIso)

    // Bids are only shown for pending and non-expired orders
    if (eff !== $Enums.OrderStatus.ORDER_PENDING) {
      return { effectiveStatus: eff, activeBids: [] }
    }

    const activeBidsCount = getActiveBidsCount(
      order.id,
      expiresAtIso,
      getBidsForOrder
    )
    if (activeBidsCount === 0) return { effectiveStatus: eff, activeBids: [] }

    const filtered = bids.filter((b) => {
      const isPending = b.status === $Enums.BidStatus.BID_PENDING
      const notExpired = !isBidExpired(b.expiresAt, b.createdAt)
      return isPending && notExpired
    })

    return { effectiveStatus: eff, activeBids: filtered }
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

  if (!order) return null

  // Handle counter offer submission
  const handleSubmitCounterOffer = async () => {
    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    // Reset form
    if (selectedBid) {
      setCounterPrice([selectedBid.pricePerUnit])
    }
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
      <NegotiationHeaderCard
        effectiveStatus={effectiveStatus ?? $Enums.OrderStatus.ORDER_PENDING}
        orderContext={order}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <BidsList
          bids={activeBids}
          selectedBidId={selectedBid?.id ?? null}
          unitLabel={order.unit}
          onSelect={setSelectedBid}
        />

        <div className="space-y-6 lg:col-span-2">
          {selectedBid ? (
            <BidDetails
              bid={selectedBid}
              isSubmitting={isSubmitting}
              orderContext={order}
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
            selectedBid.status === $Enums.BidStatus.BID_PENDING && (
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
  effectiveStatus: $Enums.OrderStatus
}

function NegotiationHeaderCard({
  orderContext,
  effectiveStatus,
}: NegotiationHeaderCardProps) {
  const getStatusColor = (status: $Enums.OrderStatus) => {
    switch (status) {
      case $Enums.OrderStatus.ORDER_PENDING:
        return "bg-amber-100 text-amber-800 border-amber-200"
      case $Enums.OrderStatus.ORDER_CONFIRMED:
        return "bg-green-100 text-green-800 border-green-200"
      case $Enums.OrderStatus.ORDER_EXPIRED:
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  // const getProductIcon = (productType: $Enums.FarmType) => {
  //   switch (productType) {
  //     case "EGG":
  //       return (
  //         <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
  //           <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
  //         </svg>
  //       )
  //     case "CHICKEN":
  //       return (
  //         <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
  //           <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
  //         </svg>
  //       )
  //     case "MILK":
  //       return (
  //         <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
  //           <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
  //         </svg>
  //       )
  //     default:
  //       return (
  //         <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
  //           <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
  //         </svg>
  //       )
  //   }
  // }

  return (
    <Card className="relative overflow-hidden border-0 bg-white shadow-lg ring-1 ring-gray-200/50">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-50 via-blue-50 to-cyan-50 opacity-50" />

      <CardHeader className="relative space-y-4 p-4 sm:space-y-6 sm:p-6 lg:p-8">
        {/* Header with icon and title */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            {/* <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg">
              {getProductIcon(orderContext.productType)}
            </div> */}
            <div className="min-w-0 flex-1 space-y-1">
              <CardTitle className="break-words text-xl font-bold text-gray-900 sm:text-2xl">
                Negotiating for Order: {orderContext.id}
              </CardTitle>
              <div className="flex items-center gap-2 text-xs text-gray-600 sm:text-sm">
                <div className="size-2 animate-pulse rounded-full bg-blue-500" />
                <span>Active negotiation in progress</span>
              </div>
            </div>
          </div>

          {/* Order details badge */}
          <div className="flex flex-row items-start gap-2 sm:flex-col sm:items-end sm:gap-2">
            <Badge
              className={`rounded-full border-2 px-3 py-1 text-xs font-medium sm:px-4 sm:py-2 sm:text-sm ${getStatusColor(effectiveStatus)}`}
              variant="outline"
            >
              {getOrderStatusText(effectiveStatus)}
            </Badge>
            <div className="rounded-full border border-indigo-500/30 bg-gradient-to-r from-indigo-500 to-blue-600 px-3 py-1 text-white shadow-md sm:px-4 sm:py-2">
              <div className="flex items-baseline justify-center gap-1 leading-none">
                <span className="text-sm font-bold sm:text-base">
                  {orderContext.quantity}
                </span>
                <span className="text-[10px] uppercase tracking-wide opacity-95 sm:text-xs">
                  {orderContext.unit}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Product details */}
        <div className="rounded-xl border border-gray-200/50 bg-gradient-to-r from-gray-50 to-blue-50/50 p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex-1 space-y-2">
              <h3 className="text-base font-semibold text-gray-900 sm:text-lg">
                {orderContext.productType} - {orderContext.subtype}
              </h3>
              <p className="text-xs text-gray-600 sm:text-sm">
                Review and respond to seller bids below to secure the best deal
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500 sm:text-sm">
              <svg
                className="size-3 shrink-0 sm:size-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
              <span className="whitespace-nowrap">Bids are time-sensitive</span>
            </div>
          </div>
        </div>

        {/* Delivery Information */}
        {(orderContext.deliveryDate ||
          orderContext.deliveryTimeSlot ||
          orderContext.hasOwnVehicle !== undefined) && (
          <div className="grid grid-cols-1 gap-3 text-sm md:grid-cols-2 lg:grid-cols-3">
            {orderContext.deliveryDate && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Delivery Date</span>
                <span className="font-semibold">
                  {formatDate(orderContext.deliveryDate)}
                </span>
              </div>
            )}
            {orderContext.deliveryTimeSlot && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Time Slot</span>
                <span className="font-semibold">
                  {formatTimeSlotString(
                    `${orderContext.deliveryTimeSlot.startTime} - ${orderContext.deliveryTimeSlot.endTime} ${orderContext.deliveryTimeSlot.timezone}`
                  )}
                </span>
              </div>
            )}
            {orderContext.hasOwnVehicle !== undefined && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Transport</span>
                <span className="font-semibold">
                  {orderContext.hasOwnVehicle
                    ? "Buyer provides transport"
                    : "Seller provides transport"}
                </span>
              </div>
            )}
          </div>
        )}
      </CardHeader>
    </Card>
  )
}

type BidsListProps = {
  bids: Bid[]
  selectedBidId: string | null
  onSelect: (bid: Bid) => void
  unitLabel: string
}

function BidsList({ bids, selectedBidId, onSelect, unitLabel }: BidsListProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Bids Awaiting Response</h3>
      {bids.map((bid) => (
        <BidCard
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
