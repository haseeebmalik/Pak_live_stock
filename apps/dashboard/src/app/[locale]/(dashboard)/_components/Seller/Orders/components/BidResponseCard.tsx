"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { Separator } from "@package/ui/separator"
import { normalizeQuantityToProperUnits } from "@package/utils"
import {
  AlertTriangle,
  CheckCircle,
  DollarSign,
  TrendingDown,
  TrendingUp,
  Truck,
  XCircle,
} from "lucide-react"

import type {
  SellerBidData,
  SellerNegotiationContext,
} from "@/lib/sellerStatusAndDateUtils/negotiationUtils"

import {
  determineSellerBidStatus,
  getSellerBidBadgeClass,
  getSellerBidStatusText,
  isBidExpired,
} from "@/lib/sellerStatusAndDateUtils/bidUtils"
import {
  formatCurrency,
  formatDateTimeConsistent,
} from "@/lib/sellerStatusAndDateUtils/dateUtils"

type CounterAnalysis = {
  priceDifference: number
  pricePercentageChange: number
  totalAmountDifference: number
  transportChanged: boolean
  recommendation: "ACCEPT" | "COUNTER" | "REJECT"
  reasoning: string
  suggestedCounterPrice?: number
}

type BidResponseCardProps = {
  bid: SellerBidData
  orderContext: SellerNegotiationContext
  isSubmitting: boolean
  onBidAction: (
    action: "ACCEPT_COUNTER" | "REJECT_COUNTER" | "WITHDRAW_BID"
  ) => void
  counterAnalysis: CounterAnalysis | null
}

export function BidResponseCard({
  bid,
  orderContext,
  isSubmitting,
  onBidAction,
  counterAnalysis,
}: BidResponseCardProps) {
  const derivedStatus = determineSellerBidStatus(
    bid.status,
    bid.hasCounterOffer,
    isBidExpired(bid.expiresAt)
  )
  const getBidStatusColor = () => getSellerBidBadgeClass(derivedStatus)

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case "ACCEPT":
        return "text-green-600 bg-green-50 border-green-200"
      case "COUNTER":
        return "text-blue-600 bg-blue-50 border-blue-200"
      case "REJECT":
        return "text-red-600 bg-red-50 border-red-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  const getPriceChangeIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="size-4 text-green-600" />
    if (change < 0) return <TrendingDown className="size-4 text-red-600" />
    return <DollarSign className="size-4 text-gray-600" />
  }

  const getPriceChangeTextColor = (priceDifference: number) => {
    if (priceDifference > 0) return "text-green-600"
    if (priceDifference < 0) return "text-red-600"
    return "text-gray-600"
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Your Offer Status</span>
          <Badge className={`${getBidStatusColor()} text-xs`}>
            {getSellerBidStatusText(derivedStatus)}
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Original Bid Section */}
        <div className="rounded-lg bg-gray-50 p-4">
          <Label className="text-xs uppercase tracking-wide text-muted-foreground">
            Your Original Offer
          </Label>
          <div className="mt-2 grid grid-cols-2 gap-4">
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(bid.pricePerUnit)}
              </p>
              <p className="text-xs text-muted-foreground">
                per {orderContext.unit}
              </p>
            </div>
            <div>
              <p className="text-lg font-semibold text-gray-700">
                {formatCurrency(bid.totalAmount)}
              </p>
              <p className="text-xs text-muted-foreground">
                Total Order Amount
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <Truck className="size-4 text-muted-foreground" />
            <span className="text-sm">
              {bid.offersTransport ? "Transport Included" : "No Transport"}
            </span>
          </div>
        </div>

        {/* Counter Offer Section (if exists) */}
        {bid.hasCounterOffer && counterAnalysis && (
          <>
            <Separator />

            <div className="space-y-4">
              <Label className="text-base font-semibold">
                Buyer&apos;s Counter Offer
              </Label>

              {/* Counter Offer Details */}
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                {/* Quantity Information */}
                <div className="mb-4 rounded-md border border-blue-100 bg-white p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-blue-800">
                      Total Quantity
                    </span>
                    <span className="text-lg font-bold text-blue-900">
                      {(() => {
                        const normalizedQuantity =
                          normalizeQuantityToProperUnits(
                            orderContext.productType as
                              | "EGG"
                              | "CHICKEN"
                              | "MILK",
                            {
                              value: orderContext.quantity,
                              unit: orderContext.unit,
                            }
                          )
                        return `${normalizedQuantity.value} ${normalizedQuantity.unit}`
                      })()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      {getPriceChangeIcon(counterAnalysis.priceDifference)}
                      <p className="text-2xl font-bold text-blue-900">
                        {bid.counterPricePerUnit !== undefined
                          ? formatCurrency(bid.counterPricePerUnit)
                          : "-"}
                      </p>
                    </div>
                    <p className="text-xs text-blue-600">
                      per {orderContext.unit}
                    </p>
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-blue-700">
                      {bid.counterTotalAmount !== undefined
                        ? formatCurrency(bid.counterTotalAmount)
                        : "-"}
                    </p>
                    <p className="text-xs text-blue-600">Total Order Amount</p>
                  </div>
                </div>

                {/* Price Change Analysis */}
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Truck className="size-4 text-blue-600" />
                    <span className="text-sm text-blue-900">
                      {bid.counterTransportOffer
                        ? "Transport Requested"
                        : "No Transport"}
                    </span>
                  </div>

                  <div className="text-right">
                    <p
                      className={`text-sm font-medium ${getPriceChangeTextColor(counterAnalysis.priceDifference)}`}
                    >
                      {counterAnalysis.priceDifference > 0 ? "+" : ""}
                      {formatCurrency(
                        Math.abs(counterAnalysis.priceDifference)
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      ({counterAnalysis.pricePercentageChange > 0 ? "+" : ""}
                      {counterAnalysis.pricePercentageChange.toFixed(1)}%)
                    </p>
                  </div>
                </div>
              </div>

              {/* AI Recommendation */}
              <div
                className={`rounded-lg border p-4 ${getRecommendationColor(counterAnalysis.recommendation)}`}
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 size-5" />
                  <div className="flex-1">
                    <Label className="font-semibold">
                      Recommendation: {counterAnalysis.recommendation}
                    </Label>
                    <p className="mt-1 text-sm">{counterAnalysis.reasoning}</p>
                    {counterAnalysis.suggestedCounterPrice && (
                      <p className="mt-2 text-sm font-medium">
                        Suggested counter: PKR{" "}
                        {counterAnalysis.suggestedCounterPrice.toLocaleString()}
                        /{orderContext.unit}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        <Separator />

        {/* Action Buttons */}
        <div className="space-y-3">
          {bid.status === "BID_COUNTERED" && bid.hasCounterOffer && (
            <div className="grid grid-cols-2 gap-3">
              <Button
                className="bg-green-600 hover:bg-green-700"
                disabled={isSubmitting}
                onClick={() => onBidAction("ACCEPT_COUNTER")}
              >
                <CheckCircle className="mr-2 size-4" />
                Accept Counter
              </Button>
              <Button
                disabled={isSubmitting}
                variant="destructive"
                onClick={() => onBidAction("REJECT_COUNTER")}
              >
                <XCircle className="mr-2 size-4" />
                Reject Counter
              </Button>
            </div>
          )}

          {(bid.status === "BID_PENDING" || bid.status === "BID_COUNTERED") && (
            <Button
              className="w-full"
              disabled={isSubmitting}
              variant="outline"
              onClick={() => onBidAction("WITHDRAW_BID")}
            >
              Withdraw Offer
            </Button>
          )}
        </div>

        {/* Bid Timeline */}
        <div className="space-y-1 text-xs text-muted-foreground">
          <p>Bid submitted: {formatDateTimeConsistent(bid.createdAt)}</p>
          <p>Bid expires: {formatDateTimeConsistent(bid.expiresAt)}</p>
          {bid.hasCounterOffer && bid.counterOfferCreatedAt && (
            <p>
              Counter offer received:{" "}
              {formatDateTimeConsistent(bid.counterOfferCreatedAt)}
            </p>
          )}
          {bid.hasCounterOffer && (
            <p>
              Counter offer expires: {formatDateTimeConsistent(bid.expiresAt)}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
