"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  ArrowRight,
  CheckCircle,
  Clock,
  TrendingDown,
  TrendingUp,
  XCircle,
} from "lucide-react"

import type {
  SellerBidData,
  SellerNegotiationContext,
} from "@/lib/sellerStatusAndDateUtils/negotiationUtils"

import {
  formatDateConsistent,
  formatDateTimeConsistent,
  formatDeliveryDate,
  formatTimeSlot,
} from "@/lib/sellerStatusAndDateUtils/dateUtils"

type SimpleCounterResponseProps = {
  order: SellerNegotiationContext
  bid: SellerBidData
  isSubmitting: boolean
  onResponse: (action: "ACCEPT" | "REJECT") => void
}

export function SimpleCounterResponse({
  order,
  bid,
  isSubmitting,
  onResponse,
}: SimpleCounterResponseProps) {
  if (!bid.hasCounterOffer || !bid.counterPricePerUnit) {
    return null
  }

  const deliveryInfo = formatDeliveryDate(order.deliveryDate)

  // Time slot will be formatted with AM/PM using shared util with error handling

  const priceDifference = bid.counterPricePerUnit - bid.pricePerUnit
  const pricePercentageChange = (priceDifference / bid.pricePerUnit) * 100
  const totalDifference = (bid.counterTotalAmount || 0) - bid.totalAmount

  const getPriceChangeColor = () => {
    if (priceDifference > 0) return "text-green-600"
    if (priceDifference < 0) return "text-red-600"
    return "text-gray-600"
  }

  const getPriceChangeIcon = () => {
    if (priceDifference > 0) return <TrendingUp className="size-4" />
    if (priceDifference < 0) return <TrendingDown className="size-4" />
    return null
  }

  const getRecommendation = () => {
    const absChange = Math.abs(pricePercentageChange)
    if (absChange <= 5)
      return { action: "ACCEPT", reason: "Small price difference (≤5%)" }
    if (absChange <= 15)
      return {
        action: "CONSIDER",
        reason: "Moderate change, evaluate carefully",
      }
    return { action: "CAREFUL", reason: "Significant change (>15%)" }
  }

  const getPriceChangeBadgeClass = () => {
    if (priceDifference > 0) return "bg-green-100 text-green-800"
    if (priceDifference < 0) return "bg-red-100 text-red-800"
    return "bg-gray-100 text-gray-800"
  }

  const getRecommendationCardClass = () => {
    if (recommendation.action === "ACCEPT")
      return "bg-green-50 border-green-200"
    if (recommendation.action === "CONSIDER")
      return "bg-yellow-50 border-yellow-200"
    return "bg-red-50 border-red-200"
  }

  const recommendation = getRecommendation()

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Counter Offer Details */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            Buyer&apos;s Counter Offer
            <Badge className="bg-blue-100 text-blue-800">New</Badge>
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            The buyer has responded with a counter offer
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Delivery Date & Time Slot */}
          <div className="rounded-md border border-blue-200 bg-blue-50 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="size-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">
                  Delivery
                </span>
              </div>
              <Badge
                className="border-blue-300 bg-white text-blue-800"
                variant="outline"
              >
                {deliveryInfo.dayLabel}
              </Badge>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-blue-900">
                {formatDateConsistent(order.deliveryDate)}
              </span>
              <span className="text-blue-400">•</span>
              <Badge className="bg-blue-600 text-white">
                {order.deliveryTimeSlot
                  ? (() => {
                      try {
                        return formatTimeSlot(order.deliveryTimeSlot)
                      } catch (error) {
                        // Fallback to flexible if time slot formatting fails
                        return "Flexible"
                      }
                    })()
                  : "Flexible"}
              </Badge>
            </div>
          </div>

          {/* Total Quantity Information */}
          <div className="rounded-md border border-blue-200 bg-blue-50 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-blue-800">
                  Total Quantity
                </span>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-blue-900">
                  {order.quantity} {order.unit}
                </p>
              </div>
            </div>
          </div>
          {/* Price Comparison */}
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-md bg-gray-50 p-3">
                <p className="text-xs text-muted-foreground">Your Bid</p>
                <p className="text-xl font-extrabold tracking-tight">
                  PKR {bid.pricePerUnit.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  per {order.unit}
                </p>
              </div>
              <div className="flex items-center justify-center">
                <ArrowRight className="size-5 text-muted-foreground" />
              </div>
              <div className="rounded-md border border-blue-200 bg-blue-50 p-3">
                <p className="text-xs text-blue-700">Counter Offer</p>
                <p className="text-xl font-extrabold tracking-tight text-blue-900">
                  PKR {bid.counterPricePerUnit.toLocaleString()}
                </p>
                <p className="text-xs text-blue-700">per {order.unit}</p>
              </div>
            </div>

            {/* Price Change Analysis */}
            <div className="rounded-md bg-gray-50 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium">Change</span>
                <Badge
                  className={`${getPriceChangeBadgeClass()} flex items-center gap-1`}
                >
                  {getPriceChangeIcon()}
                  {priceDifference > 0 ? "+" : ""}PKR{" "}
                  {Math.abs(priceDifference).toLocaleString()} (
                  {pricePercentageChange > 0 ? "+" : ""}
                  {pricePercentageChange.toFixed(1)}%)
                </Badge>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Total impact
                </span>
                <span className={`font-semibold ${getPriceChangeColor()}`}>
                  {totalDifference > 0 ? "+" : ""}PKR{" "}
                  {Math.abs(totalDifference).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Transport Comparison */}
          <div className="space-y-2">
            <p className="text-sm font-medium">Transport</p>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge
                className="border-gray-300 bg-white text-gray-800"
                variant="outline"
              >
                Your offer: {bid.offersTransport ? "Included" : "Not included"}
              </Badge>
              <Badge
                className={
                  bid.counterTransportOffer
                    ? "bg-blue-100 text-blue-800"
                    : "bg-gray-100 text-gray-800"
                }
              >
                Buyer request:{" "}
                {bid.counterTransportOffer ? "Requested" : "Not needed"}
              </Badge>
            </div>
          </div>

          {/* Recommendation */}
          <div
            className={`rounded-lg border p-4 ${getRecommendationCardClass()}`}
          >
            <p className="text-sm font-medium">Quick Assessment:</p>
            <p className="mt-1 text-sm">{recommendation.reason}</p>
          </div>
        </CardContent>
      </Card>

      {/* Action Panel */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Your Response</CardTitle>
          <p className="text-sm text-muted-foreground">
            Accept or reject the buyer&apos;s counter offer
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Final Numbers */}
          <div className="rounded-md border border-blue-200 bg-blue-50 p-3">
            <p className="mb-2 text-sm font-medium text-blue-700">
              If you accept
            </p>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm">Price per {order.unit}:</span>
                <span className="font-bold">
                  PKR {bid.counterPricePerUnit.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Total amount:</span>
                <span className="font-bold">
                  PKR {(bid.counterTotalAmount || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Transport:</span>
                <span className="font-bold">
                  {bid.counterTransportOffer ? "You provide" : "Buyer arranges"}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            <Button
              className="w-full bg-green-600 hover:bg-green-700"
              disabled={isSubmitting}
              size="lg"
              onClick={() => onResponse("ACCEPT")}
            >
              <CheckCircle className="mr-2 size-5" />
              {isSubmitting ? "Processing..." : "Accept Counter Offer"}
            </Button>

            <Button
              className="w-full"
              disabled={isSubmitting}
              size="lg"
              variant="destructive"
              onClick={() => onResponse("REJECT")}
            >
              <XCircle className="mr-2 size-5" />
              {isSubmitting ? "Processing..." : "Reject Counter Offer"}
            </Button>
          </div>

          {/* Additional Info */}
          <div className="space-y-1 text-xs text-muted-foreground">
            <p>• Accepting will confirm the order at the counter offer price</p>
            <p>• Rejecting will end the negotiation for this order</p>
            <p>
              • Counter offer expires:{" "}
              {(() => {
                try {
                  return formatDateTimeConsistent(bid.expiresAt)
                } catch (error) {
                  // Fallback to invalid date if formatting fails
                  return "Invalid Date"
                }
              })()}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
