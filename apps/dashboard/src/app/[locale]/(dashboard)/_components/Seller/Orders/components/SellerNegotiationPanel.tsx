/* eslint-disable @typescript-eslint/no-unnecessary-condition */
"use client"

import { useEffect, useState } from "react"

import { $Enums } from "@package/db"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { useToast } from "@package/ui/toast"
import { useParams } from "next/navigation"

import type {
  SellerBidData,
  SellerNegotiationContext,
} from "@/lib/sellerStatusAndDateUtils/negotiationUtils"

import { GovernmentPortals } from "@/app/[locale]/(dashboard)/_components/Client/components/GovernmentPortals"
import { api } from "@/lib/trpc/react"

import { BidSentDetails } from "./BidSentDetails"
import { SimpleBidForm } from "./SimpleBidForm"
import { SimpleCounterResponse } from "./SimpleCounterResponse"

type OrderContext = SellerNegotiationContext

function useSellerNegotiationContext(): {
  order: OrderContext | null
  bid: SellerBidData | null
  isLoading: boolean
} {
  const params = useParams<{ orderId: string }>()
  const orderId = params.orderId as string

  const utils = api.useUtils()

  // Fetch order detail for negotiation
  const {
    data: orderData,
    isLoading: isLoadingOrder,
    error: orderError,
    refetch: refetchOrderData,
  } = api.seller.getOrderDetailForNegotiation.useQuery(
    { orderId },
    {
      enabled: !!orderId,
      retry: false,
      // Always consider data stale to force refetch when returning
      staleTime: 0,
      // Refetch when window regains focus to keep data fresh
      refetchOnWindowFocus: true,
      // Refetch when network reconnects
      refetchOnReconnect: true,
      // Refetch on mount to ensure latest data when component loads
      refetchOnMount: true,
    }
  )

  // Refetch data when component mounts (when returning from capacity update)
  useEffect(() => {
    if (orderId) {
      // Invalidate cache and refetch to get fresh farm capacity data
      void (async () => {
        await utils.seller.getOrderDetailForNegotiation.invalidate({ orderId })
        await refetchOrderData()
      })()
    }
  }, [orderId, refetchOrderData, utils])

  const isLoading = isLoadingOrder

  // Return loading state
  if (isLoading) {
    return { order: null, bid: null, isLoading: true }
  }

  // Return error state (order not found)
  if (orderError || !orderData) {
    return { order: null, bid: null, isLoading: false }
  }

  // Transform order data to SellerNegotiationContext
  const order: OrderContext = {
    orderId: orderData.orderId,
    productType: orderData.productType,
    subtype: orderData.subtype,
    quantity: orderData.quantity,
    unit: orderData.unit,
    buyerName: orderData.buyerName,
    deliveryDate: orderData.deliveryDate,
    deliveryTimeSlot: orderData.deliveryTimeSlot,
    deliveryLocation: orderData.deliveryLocation,
    deliveryProvince: orderData.deliveryProvince,
    deliveryDistrict: orderData.deliveryDistrict,
    deliveryTehsil: orderData.deliveryTehsil,
    weightRangeInKgPerUnit: orderData.weightRangeInKgPerUnit,
    eggSize: orderData.eggSize,
    eggCategory: orderData.eggCategory,
    hasOwnVehicle: orderData.hasOwnVehicle,
    orderStatus: orderData.orderStatus,
    orderExpiresAt: orderData.orderExpiresAt,
    sellerFarms: orderData.sellerFarms || [],
  }

  // Transform bid data to SellerBidData
  const bid: SellerBidData | null = orderData?.myBid
    ? {
        id: orderData.myBid.id,
        orderId: orderData.myBid.orderId,
        farmId: orderData.myBid.farmId,
        pricePerUnit: orderData.myBid.pricePerUnit,
        totalAmount: orderData.myBid.totalAmount,
        offersTransport: orderData.myBid.offersTransport,
        status: orderData.myBid.status,
        bidAttemptNumber: orderData.myBid.bidAttemptNumber,
        createdAt: orderData.myBid.createdAt,
        expiresAt: orderData.myBid.expiresAt,
        hasCounterOffer: orderData.myBid.hasCounterOffer,
        counterPricePerUnit: orderData.myBid.counterPricePerUnit,
        counterTotalAmount: orderData.myBid.counterTotalAmount,
        counterTransportOffer: orderData.myBid.counterTransportOffer,
        counterOfferCreatedAt: orderData.myBid.counterOfferCreatedAt,
        counterOfferExpiresAt: orderData.myBid.counterOfferExpiresAt,
        counterOfferAccepted: orderData.myBid.counterOfferAccepted,
        bidResponseId: orderData.myBid.bidResponseId,
      }
    : null

  return { order, bid, isLoading: false }
}

export function SellerNegotiationPanel() {
  const { toast } = useToast()
  const { order, bid, isLoading } = useSellerNegotiationContext()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const utils = api.useUtils()
  const params = useParams<{ orderId: string; locale?: string }>()
  const orderId = params.orderId as string
  const locale = params.locale

  // Initialize mutation hook - must be called unconditionally (Rules of Hooks)
  const placeBidMutation = api.seller.placeBid.useMutation({
    onSuccess: async () => {
      // Refetch order and bid data
      if (order) {
        await utils.seller.getOrderDetailForNegotiation.invalidate({
          orderId: order.orderId,
        })
      }
      toast({
        variant: "success",
        title: "Bid submitted successfully",
        description: "We'll notify you when the buyer responds.",
      })
    },
    onError: (error) => {
      // console.error("Failed to place bid:", error)
      toast({
        variant: "destructive",
        title: "Failed to Place Bid",
        description:
          error.message ||
          "An error occurred while placing your bid. Please try again.",
      })
    },
  })

  const withdrawBidMutation = api.seller.withdrawBid.useMutation({
    onSuccess: async () => {
      if (order) {
        await utils.seller.getOrderDetailForNegotiation.invalidate({
          orderId: order.orderId,
        })
      }
      toast({
        variant: "success",
        title: "Bid withdrawn",
        description: "Your bid has been withdrawn successfully.",
      })
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Failed to withdraw bid",
        description: error.message || "Please try again.",
      })
    },
  })

  // Initialize mutations for counter offer actions - must be called before any early returns
  const acceptCounterOfferMutation = api.seller.acceptCounterOffer.useMutation({
    onSuccess: async () => {
      // Refetch order and bid data
      if (order) {
        await utils.seller.getOrderDetailForNegotiation.invalidate({
          orderId: order.orderId,
        })
      }
      toast({
        variant: "success",
        title: "Counter offer accepted",
        description: "The order has been confirmed at the counter offer price.",
      })
      // Redirect to order details page
      if (order) {
        window.location.href = `/seller/orders/${order.orderId}`
      }
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Failed to accept counter offer",
        description: error.message || "An error occurred. Please try again.",
      })
    },
  })

  const rejectCounterOfferMutation = api.seller.rejectCounterOffer.useMutation({
    onSuccess: async () => {
      // Refetch order and bid data
      if (order) {
        await utils.seller.getOrderDetailForNegotiation.invalidate({
          orderId: order.orderId,
        })
      }
      toast({
        variant: "success",
        title: "Counter offer rejected",
        description: "The counter offer has been rejected.",
      })
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Failed to reject counter offer",
        description: error.message || "An error occurred. Please try again.",
      })
    },
  })

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="mx-auto size-8 animate-spin rounded-full border-b-2 border-blue-600" />
        </div>
      </div>
    )
  }

  // Show error state (order not found)
  if (!order) {
    const orderDetailPath = locale
      ? `/${locale}/seller/orders/${orderId}`
      : `/seller/orders/${orderId}`

    return (
      <Card>
        <CardHeader>
          <CardTitle>Order Not Found</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            The order you&apos;re looking for could not be found. It may have
            been moved to next stages.
          </p>
          <Button
            className="bg-orange-600 hover:bg-orange-700"
            onClick={() => {
              window.location.href = orderDetailPath
            }}
          >
            View Detail Page
          </Button>
        </CardContent>
      </Card>
    )
  }

  // Handle bid submission
  const handleBidSubmit = async (bidData: {
    farmId: string
    pricePerUnit: number
    offersTransport: boolean
  }) => {
    if (!order) return

    setIsSubmitting(true)

    try {
      const totalAmount = bidData.pricePerUnit * order.quantity

      await placeBidMutation.mutateAsync({
        orderId: order.orderId,
        farmId: bidData.farmId,
        pricePerUnit: bidData.pricePerUnit,
        totalAmount,
        offersTransport: bidData.offersTransport,
      })
    } catch (error) {
      // Error is handled by mutation onError
      // console.error("Bid submission error:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle counter offer response
  const handleCounterResponse = async (action: "ACCEPT" | "REJECT") => {
    if (!bid || !bid.bidResponseId) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Counter offer information is missing.",
      })
      return
    }

    setIsSubmitting(true)

    try {
      if (action === "ACCEPT") {
        await acceptCounterOfferMutation.mutateAsync({
          bidResponseId: bid.bidResponseId,
        })
      } else {
        await rejectCounterOfferMutation.mutateAsync({
          bidResponseId: bid.bidResponseId,
        })
      }
    } catch (error) {
      // Error is handled by mutation onError
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle bid withdrawal
  const handleWithdraw = async () => {
    if (!bid) return
    setIsSubmitting(true)
    try {
      await withdrawBidMutation.mutateAsync({ bidId: bid.id })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Check if order is confirmed
  const isOrderConfirmed =
    order.orderStatus === $Enums.OrderStatus.ORDER_CONFIRMED

  return (
    <div className="space-y-6">
      {/* Government Portals - Always visible at the top */}
      <GovernmentPortals closable />

      {/* <SimpleNegotiationHeader order={order} bid={bid} /> */}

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
                  Bid Confirmed
                </h3>
                <p className="mt-1 text-sm text-green-800">
                  Your bid has been accepted and the order is now confirmed. You
                  can view the order details to track its progress and manage
                  delivery.
                </p>
                <div className="mt-4">
                  <Button
                    className="bg-green-600 text-white hover:bg-green-700"
                    onClick={() =>
                      (window.location.href = `/seller/orders/${order.orderId}`)
                    }
                  >
                    View Detail
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {(() => {
        if (!bid) {
          // State 1: No bid yet - show bid placement form
          return (
            <SimpleBidForm
              isSubmitting={isSubmitting}
              order={order}
              orderId={order.orderId}
              onSubmit={handleBidSubmit}
            />
          )
        }

        if (bid.hasCounterOffer && !bid.counterOfferAccepted) {
          // State 2: Buyer's counter offer - show accept/reject
          // Check both hasCounterOffer flag and ensure it hasn't been accepted yet
          return (
            <SimpleCounterResponse
              bid={bid}
              isSubmitting={isSubmitting}
              order={order}
              onResponse={handleCounterResponse}
            />
          )
        }

        // State 3: Bid sent - show bid details with built-in confirm dialog
        return (
          <BidSentDetails
            bid={bid}
            isWithdrawing={isSubmitting}
            order={order}
            onWithdraw={handleWithdraw}
          />
        )
      })()}
    </div>
  )
}

// function SimpleNegotiationHeader({ order, bid }: SimpleNegotiationHeaderProps) {

//   const getStatusInfo = () => {
//     if (!bid) {
//       return {
//         label: "Place Bid",
//         color: "bg-gray-100 text-gray-800"
//       }
//     }

//     if (bid.hasCounterOffer && bid.status === "BID_COUNTERED") {
//       return {
//         label: "Buyer's Counter Offer",
//         color: "bg-blue-100 text-blue-800"
//       }
//     }

//     return {
//       label: "Bid Sent",
//       color: "bg-yellow-100 text-yellow-800"
//     }
//   }

//   const statusInfo = getStatusInfo()

//   return (
//     <Card className="border-blue-200 bg-blue-50/30">
//       <CardHeader>
//         <CardTitle className="flex items-center justify-between">
//           <span>{statusInfo.label} - Order {order.orderId}</span>
//           <div className="flex items-center gap-2">
//             <Badge variant="outline" className={statusInfo.color}>
//               {statusInfo.label}
//             </Badge>
//             <Badge variant="outline">
//               {order.quantity} {order.unit} {order.productType}
//             </Badge>
//           </div>
//         </CardTitle>
//       </CardHeader>
//     </Card>
//   )
// }
