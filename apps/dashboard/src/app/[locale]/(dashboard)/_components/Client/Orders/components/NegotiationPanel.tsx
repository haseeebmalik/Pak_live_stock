/* eslint-disable @typescript-eslint/no-unnecessary-condition */
/* eslint-disable no-nested-ternary */
/* eslint-disable max-lines */
/* eslint-disable react/no-unescaped-entities */
"use client"

import { useEffect, useMemo, useState } from "react"

import { $Enums } from "@package/db"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { useToast } from "@package/ui/toast"
import { Inbox } from "lucide-react"
import { useParams, useRouter } from "next/navigation"

import { isBidExpired } from "@/lib/buyerStatusAndDateUtils"
import { api } from "@/lib/trpc/react"

import { BidCard } from "./BidCard"
import { BidDetails } from "./BidDetails"
import { CounterOfferCard } from "./CounterOfferCard"
import { CounterOfferPanel } from "./CounterOfferPanel"
import { NegotiationHeaderCard } from "./NegotiationHeaderCard"

// ... existing code ...

type Bid = {
  id: string
  orderId: string
  farmId: string
  farmName: string
  farmLocation?: string | null
  farmProvince?: string | null
  farmDistrict?: string | null
  farmTehsil?: string | null
  farmRating: number
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
  status: $Enums.BidStatus
  bidAttemptNumber: number
  createdAt: string
  expiresAt: string
  sellerName: string
  sellerLevel: string
  sellerRating: number | null
  sellerReviewCount?: number
  // Optional counter-offer fields populated by API if buyer has sent one
  hasCounterOffer?: boolean
  counterPricePerUnit?: number
  counterTransportOffer?: boolean
  counterOfferCreatedAt?: string
  counterOfferAccepted?: boolean
}

type OrderContext = {
  id: string
  productType: $Enums.FarmType
  subtype: string
  quantity: number
  unit: string
  deliveryDate?: string
  deliveryTimeSlot?: { startTime: string; endTime: string; timezone: string }
  hasOwnVehicle?: boolean
  status?: $Enums.OrderStatus
  // product specifics
  weightRangeInKgPerUnit?: string
  eggSize?: $Enums.EggSize
  eggCategory?: $Enums.EggCategory
  // Buyer's original offer price for range calculations
  pricePerUnit?: number
}

type ApiBidResponse = {
  id: string
  orderId?: string
  farmId?: string
  farmName: string
  farmLocation?: string | null
  farmProvince?: string | null
  farmDistrict?: string | null
  farmTehsil?: string | null
  farmRating?: number
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
  status: $Enums.BidStatus
  bidAttemptNumber?: number
  createdAt: string
  expiresAt: string
  sellerName: string
  sellerLevel?: string
  sellerRating?: number | null
  sellerReviewCount?: number
  hasCounterOffer?: boolean
  counterPricePerUnit?: number
  counterTransportOffer?: boolean
  counterOfferCreatedAt?: string
  counterOfferAccepted?: boolean
}

type ApiOrderResponse = {
  id: string
  productType: $Enums.FarmType
  productSubType: string | null
  quantity: string
  deliveryDate: string
  deliveryTimeSlot: { startTime: string; endTime: string; timezone: string }
  hasOwnVehicle: boolean
  status: $Enums.OrderStatus
  weightRangeInKgPerUnit?: string
  eggSize?: $Enums.EggSize
  eggCategory?: $Enums.EggCategory
  pricePerUnit?: number
}

function useOrderContext(): {
  order: OrderContext | null
  bids: Bid[]
  refetch: () => Promise<unknown>
  isLoading: boolean
} {
  const params = useParams<{ orderId: string }>()
  const orderId = params.orderId
  const { data, isLoading, refetch } = api.buyer.getNegotiationData.useQuery(
    { orderId: orderId as string },
    {
      enabled: !!orderId,
      // Cache for 30 minutes to ensure fresh negotiation data
      staleTime: 30 * 60 * 1000, // 30 minutes
      // Refetch when window regains focus to keep data fresh
      refetchOnWindowFocus: true,
      // Refetch when network reconnects
      refetchOnReconnect: true,
      // Refetch on mount to ensure latest data when component loads
      refetchOnMount: true,
    }
  )
  if (!orderId || isLoading || !data) {
    return {
      order: null,
      bids: [],
      refetch: () => Promise.resolve({}),
      isLoading,
    }
  }
  const orderDetails = data.order
  if (!orderDetails) {
    return { order: null, bids: [], refetch, isLoading }
  }
  let unit = "kg"
  if (orderDetails.productType === "EGG") {
    unit = "dozen"
  } else if (orderDetails.productType === "MILK") {
    unit = "liters"
  }
  // Parse quantity number from display string if possible; fallback to heuristic
  const qtyMatch = orderDetails.quantity.match(/\d+[\d,]*/)
  const qty = qtyMatch ? parseInt(qtyMatch[0].replace(/,/g, ""), 10) : 0
  const typedOrderDetails = orderDetails as ApiOrderResponse
  const order: OrderContext = {
    id: typedOrderDetails.id,
    productType: typedOrderDetails.productType,
    subtype: typedOrderDetails.productSubType || "",
    quantity: qty,
    unit,
    deliveryDate: typedOrderDetails.deliveryDate,
    deliveryTimeSlot: typedOrderDetails.deliveryTimeSlot,
    hasOwnVehicle: typedOrderDetails.hasOwnVehicle,
    status: typedOrderDetails.status,
    weightRangeInKgPerUnit: typedOrderDetails.weightRangeInKgPerUnit,
    eggSize: typedOrderDetails.eggSize,
    eggCategory: typedOrderDetails.eggCategory,
    pricePerUnit: typedOrderDetails.pricePerUnit,
  }
  const bids: Bid[] = (data.bids ?? []).map((b: ApiBidResponse) => ({
    id: b.id,
    orderId: b.orderId ?? "",
    farmId: b.farmId ?? "",
    farmName: b.farmName,
    farmLocation: b.farmLocation ?? null,
    farmProvince: b.farmProvince ?? null,
    farmDistrict: b.farmDistrict ?? null,
    farmTehsil: b.farmTehsil ?? null,
    farmRating: b.farmRating ?? 0,
    pricePerUnit: b.pricePerUnit,
    totalAmount: b.totalAmount,
    offersTransport: b.offersTransport ?? false,
    status: b.status,
    bidAttemptNumber: b.bidAttemptNumber ?? 0,
    createdAt: b.createdAt,
    expiresAt: b.expiresAt,
    sellerName: b.sellerName,
    sellerLevel: b.sellerLevel ?? "",
    sellerRating: b.sellerRating ?? null,
    sellerReviewCount: b.sellerReviewCount ?? 0,
    hasCounterOffer: b.hasCounterOffer,
    counterPricePerUnit: b.counterPricePerUnit,
    counterTransportOffer: b.counterTransportOffer,
    counterOfferCreatedAt: b.counterOfferCreatedAt,
    counterOfferAccepted: b.counterOfferAccepted,
  }))
  return { order, bids, refetch, isLoading }
}

export function NegotiationPanel() {
  const { toast } = useToast()
  const { order, bids, isLoading } = useOrderContext()
  const utils = api.useUtils()
  const router = useRouter()
  const { orderId, locale } = useParams<{ orderId: string; locale: string }>()
  const [statusBanner, setStatusBanner] = useState<{
    type: "success" | "info" | "error"
    message: string
  } | null>(null)
  const acceptBid = api.buyer.acceptBid.useMutation({
    onSuccess: async () => {
      // Invalidate order details cache to ensure fresh data when redirecting
      await utils.buyer.getOrderDetail.invalidate({ orderId })

      toast({ variant: "success", title: "Offer accepted" })
      setStatusBanner({
        type: "success",
        message: "Offer accepted. Order is now confirmed.",
      })
      // Redirect to order details after a short delay so the toast is visible
      setTimeout(() => {
        const target = `/${locale}/client/orders/${orderId}`
        router.push(target)
      }, 1200)
    },
    onError: (e) => {
      toast({
        variant: "destructive",
        title: "Failed to accept offer",
        description: e.message,
      })
      setStatusBanner({
        type: "error",
        message: "Failed to accept offer. Please try again.",
      })
    },
  })
  const rejectBid = api.buyer.rejectBid.useMutation({
    // Optimistic update: remove the bid from cache immediately
    onMutate: async (variables) => {
      const currentOrderId = order?.id
      if (!currentOrderId) return
      await utils.buyer.getNegotiationData.cancel({ orderId: currentOrderId })
      const previous = utils.buyer.getNegotiationData.getData({
        orderId: currentOrderId,
      })
      utils.buyer.getNegotiationData.setData(
        { orderId: currentOrderId },
        (old) => {
          if (!old) return old
          return {
            ...old,
            bids: (old.bids ?? []).filter((b) => b.id !== variables.bidId),
          }
        }
      )
      return { previous, currentOrderId }
    },
    onError: (e, _variables, context) => {
      if (context?.currentOrderId) {
        utils.buyer.getNegotiationData.setData(
          { orderId: context.currentOrderId },
          context.previous
        )
      }
      toast({
        variant: "destructive",
        title: "Failed to reject offer",
        description: e.message,
      })
      setStatusBanner({
        type: "error",
        message: "Failed to reject offer. Please try again.",
      })
    },
    onSuccess: () => {
      toast({ variant: "success", title: "Offer rejected" })
      // Do not show an info banner for rejected bids and avoid extra refetches.
      // Optimistic cache update above already removed the bid; a background invalidate is sufficient later if needed.
    },
    onSettled: () => {
      // No immediate refetch to avoid duplicate calls
    },
  })
  // Track last counter offer locally to render a read-only summary without refetching
  const [lastCounter, setLastCounter] = useState<{
    price: number
    transport: boolean
  } | null>(null)
  const sendCounter = api.buyer.sendCounterOffer.useMutation({
    onSuccess: () => {
      toast({ variant: "success", title: "Counter offer sent by Buyer" })
      // No status banner - counter offer card shows the status instead
      setLastCounter({ price: counterPrice[0], transport: counterTransport })
      // Optimistically mark the selected bid as still pending; avoid refetch to keep single API call
    },
    onError: (e) => {
      toast({
        variant: "destructive",
        title: "Failed to send counter",
        description: e.message,
      })
      setStatusBanner({
        type: "error",
        message: "Failed to send counter offer. Please try again.",
      })
    },
  })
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

    const eff = $Enums.OrderStatus.ORDER_PENDING

    // Bids are only shown for pending and non-expired orders
    if (eff !== $Enums.OrderStatus.ORDER_PENDING) {
      return { effectiveStatus: eff, activeBids: [] }
    }

    if (bids.length === 0) return { effectiveStatus: eff, activeBids: [] }

    const filtered = bids.filter((b) => {
      const isPendingOrCountered =
        b.status === $Enums.BidStatus.BID_PENDING ||
        b.status === $Enums.BidStatus.BID_COUNTERED
      const notExpired = !isBidExpired(b.expiresAt, b.createdAt)
      return isPendingOrCountered && notExpired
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
  const [counterTransport, setCounterTransport] = useState<boolean>(false)
  // Derive loading state from mutations for accurate button UI
  const isAccepting = acceptBid.isPending
  const isRejecting = rejectBid.isPending
  const isCounterSubmitting = sendCounter.isPending
  const isSubmitting = isAccepting || isRejecting || isCounterSubmitting

  // Initialize counter price based on selected bid's price
  useEffect(() => {
    if (selectedBid) {
      // Only initialize if there's no existing counter offer for this bid
      // This ensures we start with the seller's bid price
      const hasExistingCounter =
        selectedBid.hasCounterOffer ||
        (selectedBid.status === $Enums.BidStatus.BID_COUNTERED &&
          selectedBid.counterPricePerUnit !== undefined)
      if (!hasExistingCounter && lastCounter === null) {
        setCounterPrice([selectedBid.pricePerUnit])
      }
    }
  }, [selectedBid, lastCounter])

  // Initialize counter transport based on original order selection
  useEffect(() => {
    if (order) {
      // If buyer originally said they provide transport, counterTransport should be false (cannot request seller transport)
      // If buyer originally said they need transport, default to requesting seller transport
      setCounterTransport(order.hasOwnVehicle ? false : true)
    }
  }, [order])

  // Initialize lastCounter from API if there is an existing counter offer on the selected bid
  useEffect(() => {
    if (selectedBid) {
      // If bid is countered or has counter offer data, load it from API
      if (
        (selectedBid.status === $Enums.BidStatus.BID_COUNTERED ||
          selectedBid.hasCounterOffer) &&
        selectedBid.counterPricePerUnit
      ) {
        const price = selectedBid.counterPricePerUnit
        const transport =
          selectedBid.counterTransportOffer !== undefined
            ? selectedBid.counterTransportOffer
            : counterTransport
        setLastCounter({ price, transport })
      } else {
        // Reset lastCounter if the selected bid doesn't have a counter offer
        setLastCounter(null)
      }
    }
  }, [selectedBid, counterTransport])

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="mx-auto size-8 animate-spin rounded-full border-b-2 border-gray-900" />
      </div>
    )
  }

  // Show error state (order not found)
  if (!order) {
    const orderDetailPath = `/${locale}/client/orders/${orderId}`

    return (
      <Card>
        <CardHeader>
          <CardTitle>Order Not Found</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            The order you're looking for could not be found. It may have been
            moved to next stages.
          </p>
          <Button
            onClick={() => {
              router.push(orderDetailPath)
            }}
          >
            View Detail Page
          </Button>
        </CardContent>
      </Card>
    )
  }

  // Handle counter offer submission
  const handleSubmitCounterOffer = async () => {
    if (selectedBid) {
      // If buyer originally said they provide transport, counterTransportOffer must be false
      const finalCounterTransport = order?.hasOwnVehicle
        ? false
        : counterTransport
      await sendCounter.mutateAsync({
        bidId: selectedBid.id,
        counterPricePerUnit: counterPrice[0],
        counterTransportOffer: finalCounterTransport,
      })
    }

    // Reset form
    if (selectedBid) {
      setCounterPrice([selectedBid.pricePerUnit])
    }
  }

  // Handle bid action
  const handleBidAction = async (action: "ACCEPT" | "REJECT") => {
    if (selectedBid) {
      if (action === "ACCEPT") {
        await acceptBid.mutateAsync({ bidId: selectedBid.id })
      } else {
        const rejectedId = selectedBid.id
        await rejectBid.mutateAsync({ bidId: rejectedId })
        // If the currently selected bid was removed, move selection to next available
        // This will naturally occur from activeBids change, but enforce immediate UX update
        if (rejectedId === selectedBid.id) {
          const remaining = activeBids.filter((b) => b.id !== rejectedId)
          setSelectedBid(remaining[0] ?? null)
        }
      }
    }
  }

  // Check if order is confirmed
  const isOrderConfirmed = order.status === $Enums.OrderStatus.ORDER_CONFIRMED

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
          {isOrderConfirmed && (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="flex size-10 items-center justify-center rounded-full bg-green-100">
                    <svg
                      className="size-6 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M5 13l4 4L19 7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                      />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-green-900">
                      Order Confirmed
                    </h3>
                    <p className="mt-1 text-sm text-green-800">
                      Your offers has been accepted and the order is now
                      confirmed. You can view the order details to track its
                      progress.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          {statusBanner && (
            <div
              className={`rounded-lg border p-3 text-sm ${
                statusBanner.type === "success"
                  ? "border-green-200 bg-green-50 text-green-800"
                  : statusBanner.type === "info"
                    ? "border-blue-200 bg-blue-50 text-blue-800"
                    : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              {statusBanner.message}
            </div>
          )}
          {selectedBid ? (
            <BidDetails
              bid={selectedBid}
              isAccepting={isAccepting}
              isRejecting={isRejecting}
              isSubmitting={isSubmitting}
              orderContext={order}
              hideActions={
                Boolean(lastCounter) || Boolean(selectedBid.hasCounterOffer)
              }
              onBidAction={handleBidAction}
            />
          ) : (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="space-y-4 text-center">
                  <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-gray-100">
                    <Inbox className="size-10 text-gray-400" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      No Active Offers
                    </h3>
                    <p className="max-w-md text-sm text-muted-foreground">
                      There are currently no active offers awaiting your
                      response. Sellers may still submit offers, so check back
                      soon.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {selectedBid &&
            (selectedBid.status === $Enums.BidStatus.BID_PENDING ||
              selectedBid.status === $Enums.BidStatus.BID_COUNTERED) && (
              <>
                {(() => {
                  const hasCounter =
                    lastCounter !== null ||
                    selectedBid.hasCounterOffer ||
                    (selectedBid.status === $Enums.BidStatus.BID_COUNTERED &&
                      selectedBid.counterPricePerUnit !== undefined)

                  if (hasCounter) {
                    return (
                      <CounterOfferCard
                        bid={selectedBid}
                        lastCounter={lastCounter}
                        orderContext={order}
                      />
                    )
                  }

                  if (selectedBid.status === $Enums.BidStatus.BID_PENDING) {
                    return (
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
                    )
                  }

                  return null
                })()}
              </>
            )}
        </div>
      </div>
    </div>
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
      <h3 className="text-lg font-semibold">Offers Awaiting Response</h3>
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
