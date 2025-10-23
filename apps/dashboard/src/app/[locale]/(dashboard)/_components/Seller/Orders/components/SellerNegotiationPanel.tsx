/* eslint-disable @typescript-eslint/no-unnecessary-condition */
"use client"

import { useEffect, useState } from "react"

import { $Enums } from "@package/db"
import { Card, CardHeader, CardTitle } from "@package/ui/card"
import { getUnitFor } from "@package/utils"
import { useParams } from "next/navigation"

import type {
  SellerBidData,
  SellerNegotiationContext,
} from "@/lib/sellerStatusAndDateUtils/negotiationUtils"

import { GovernmentPortals } from "@/app/[locale]/(dashboard)/_components/Client/components/GovernmentPortals"
import { getSellerBidForOrder } from "@/lib/mock/sellerBids"
import { getSellerOrderById } from "@/lib/mock/sellerData"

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
  const orderId = params.orderId
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setIsLoading(false), 500)
    return () => clearTimeout(timer)
  }, [])

  if (!orderId) return { order: null, bid: null, isLoading }

  const orderDetails = getSellerOrderById(orderId)
  if (!orderDetails) return { order: null, bid: null, isLoading }

  const unit = getUnitFor(orderDetails.productType)

  // Parse quantity number from display string
  const qtyMatch = orderDetails.quantityFormatted?.match(/\d+[\d,]*/)
  const qty = qtyMatch ? parseInt(qtyMatch[0].replace(/,/g, "")) : 0

  const order: OrderContext = {
    orderId: orderDetails.id,
    productType: orderDetails.productType,
    subtype:
      (orderDetails as { subtype?: string; productSubtype?: string }).subtype ||
      (orderDetails as { subtype?: string; productSubtype?: string })
        .productSubtype ||
      "",
    quantity: qty,
    unit,
    buyerName: orderDetails.buyerName,
    buyerRating: 4.2, // Mock rating
    deliveryDate: orderDetails.deliveryDate,
    deliveryTimeSlot: orderDetails.deliveryTimeSlot,
    // Some mock orders have `deliveryLocation` as an object; normalize to string
    deliveryLocation: (() => {
      const deliveryLocation = (
        orderDetails as { deliveryLocation?: string | { fullAddress?: string } }
      ).deliveryLocation
      if (typeof deliveryLocation === "string") {
        return deliveryLocation
      }
      return deliveryLocation?.fullAddress || ""
    })(),
    hasOwnVehicle: orderDetails.hasOwnVehicle,
    orderStatus: orderDetails.status,
    orderExpiresAt: orderDetails.expiresAt,
  }

  let bid = getSellerBidForOrder(orderId)

  // Fallback: if no explicit bid found but order indicates a bid exists,
  // synthesize a minimal bid object using order fields so UI renders correctly
  const orderWithBidInfo = orderDetails as {
    hasMyBid?: boolean
    myBidStatus?: $Enums.BidStatus
    quantityFormatted?: string
    totalAmountFormatted?: string
    hasCounterOffer?: boolean
    hasOwnVehicle?: boolean
    createdAt?: string
    bidExpiresAt?: string
    expiresAt?: string
  }

  if (!bid && orderWithBidInfo.hasMyBid && orderWithBidInfo.myBidStatus) {
    // Try to infer unit quantity from formatted quantity string (e.g., "100 liters")
    const inferredQtyMatch = (orderWithBidInfo.quantityFormatted ?? "").match(
      /\d+[\d,]*/
    )
    const inferredQty = inferredQtyMatch
      ? parseInt(inferredQtyMatch[0].replace(/,/g, ""))
      : 0

    // Try to infer total amount numeric value from formatted currency (e.g., "PKR 3,300")
    const totalAmountNum =
      typeof orderWithBidInfo.totalAmountFormatted === "string"
        ? parseInt(
            (orderWithBidInfo.totalAmountFormatted as string).replace(
              /[^0-9]/g,
              ""
            )
          ) || 0
        : 0

    // Derive a reasonable pricePerUnit; avoid zero to prevent divide-by-zero in UI
    const derivedPricePerUnit =
      inferredQty > 0 && totalAmountNum > 0
        ? Math.max(1, Math.round(totalAmountNum / inferredQty))
        : 100

    // If counter offer exists, suggest a counter price slightly different
    const hasCounter = orderWithBidInfo.hasCounterOffer ?? false
    const derivedCounterPrice = hasCounter
      ? Math.max(1, Math.round(derivedPricePerUnit * 0.95))
      : undefined
    const derivedCounterTotal =
      hasCounter && inferredQty > 0
        ? derivedCounterPrice! * inferredQty
        : undefined
    bid = {
      id: `synthetic_${orderId}`,
      orderId,
      farmId: "synthetic_farm",
      pricePerUnit: derivedPricePerUnit,
      totalAmount:
        inferredQty > 0
          ? derivedPricePerUnit * inferredQty
          : derivedPricePerUnit,
      offersTransport: !orderWithBidInfo.hasOwnVehicle,
      status: orderWithBidInfo.myBidStatus || "BID_PENDING",
      bidAttemptNumber: 1,
      createdAt: orderWithBidInfo.createdAt ?? new Date().toISOString(),
      expiresAt:
        orderWithBidInfo.bidExpiresAt ||
        orderWithBidInfo.expiresAt ||
        new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      hasCounterOffer: hasCounter,
      counterPricePerUnit: derivedCounterPrice,
      counterTotalAmount: derivedCounterTotal,
      counterTransportOffer: hasCounter ? false : undefined,
      counterOfferCreatedAt: undefined,
      counterOfferAccepted: false,
    }
  }

  return { order, bid, isLoading }
}

export function SellerNegotiationPanel() {
  const { order, bid } = useSellerNegotiationContext()
  const [isSubmitting, setIsSubmitting] = useState(false)

  // if (isLoading === true) {
  //   return (
  //     <div className="flex items-center justify-center p-8">
  //       <div className="text-center">
  //         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
  //         <p className="mt-2 text-sm text-muted-foreground">Loading...</p>
  //       </div>
  //     </div>
  //   )
  // }

  if (!order) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Order Not Found</CardTitle>
        </CardHeader>
      </Card>
    )
  }

  // Handle bid submission
  const handleBidSubmit = async () => {
    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    setIsSubmitting(false)

    // TODO: Replace with toast notification and actual API calls
  }

  // Handle counter offer response
  const handleCounterResponse = async () => {
    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    setIsSubmitting(false)

    // TODO: Replace with toast notification and actual API calls
  }

  // Handle bid withdrawal
  const handleWithdraw = async () => {
    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    setIsSubmitting(false)

    // TODO: Replace with toast notification and actual API calls
  }

  return (
    <div className="space-y-6">
      {/* Government Portals - Always visible at the top */}
      <GovernmentPortals />

      {/* <SimpleNegotiationHeader order={order} bid={bid} /> */}

      {(() => {
        if (!bid) {
          // State 1: No bid yet - show bid placement form
          return (
            <SimpleBidForm
              isSubmitting={isSubmitting}
              order={order}
              onSubmit={handleBidSubmit}
            />
          )
        }

        if (
          bid.hasCounterOffer &&
          bid.status === $Enums.BidStatus.BID_COUNTERED
        ) {
          // State 2: Buyer's counter offer - show accept/reject
          return (
            <SimpleCounterResponse
              bid={bid}
              isSubmitting={isSubmitting}
              order={order}
              onResponse={handleCounterResponse}
            />
          )
        }

        // State 3: Bid sent - show bid details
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
