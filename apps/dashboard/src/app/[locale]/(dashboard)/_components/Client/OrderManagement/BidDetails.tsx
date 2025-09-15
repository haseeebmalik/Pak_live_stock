"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { Separator } from "@package/ui/separator"
import { CheckCircle, XCircle } from "lucide-react"

import type { $Enums } from "@package/db"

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

type BidDetailsProps = {
  bid: Bid
  orderContext: OrderContext
  currentMarketRate: number
  isSubmitting: boolean
  onBidAction: (action: "ACCEPT" | "REJECT") => void
}

export function BidDetails({
  bid,
  orderContext,
  currentMarketRate,
  isSubmitting,
  onBidAction,
}: BidDetailsProps) {
  // Get status styling - simplified
  const getStatusBadge = (status: BidStatus) => {
    const styles = {
      PENDING: "bg-orange-100 text-orange-800",
      ACCEPTED: "bg-green-100 text-green-800",
      REJECTED: "bg-red-100 text-red-800",
      COUNTERED: "bg-yellow-100 text-yellow-800",
      EXPIRED: "bg-gray-100 text-gray-800",
      WITHDRAWN: "bg-gray-100 text-gray-800",
    }
    return styles[status] || styles.PENDING
  }

  // Get transport display
  const getTransportDisplay = (offersTransport: boolean) => {
    return offersTransport
      ? "Seller Provides Transport"
      : "Buyer Arranges Transport"
  }

  const getPriceComparison = () => {
    const isBelowMarket = bid.pricePerUnit < currentMarketRate
    const isAboveMarket = bid.pricePerUnit > currentMarketRate
    const percentage = Math.abs(
      ((bid.pricePerUnit - currentMarketRate) / currentMarketRate) * 100
    ).toFixed(1)

    let direction = "="
    let sign = ""
    let label = "At Market Price"
    if (isBelowMarket) {
      direction = "↓"
      sign = "-"
      label = "Below Market"
    } else if (isAboveMarket) {
      direction = "↑"
      sign = "+"
      label = "Above Market"
    }

    return { isBelowMarket, isAboveMarket, percentage, direction, sign, label }
  }

  const priceComparison = getPriceComparison()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{bid.farmName}</span>
          <div className="text-right">
            <Badge className={getStatusBadge(bid.status)}>
              {bid.status === "PENDING" ? "Awaiting Response" : bid.status}
            </Badge>
            <p className="mt-1 text-xs text-muted-foreground">
              Expires: {bid.expiresAt}
            </p>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Price Comparison Section */}
        <div className="grid grid-cols-1 gap-4 rounded-lg bg-gray-50 p-4 md:grid-cols-3">
          <div className="text-center">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">
              Seller&apos;s Offer
            </Label>
            <div className="mt-1">
              <p className="text-2xl font-bold text-blue-600">
                PKR {bid.pricePerUnit}
              </p>
              <p className="text-xs text-muted-foreground">
                per {orderContext.unit}
              </p>
            </div>
          </div>
          <div className="text-center">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">
              Market Price
            </Label>
            <div className="mt-1">
              <p className="text-2xl font-bold text-green-600">
                PKR {currentMarketRate}
              </p>
              <p className="text-xs text-muted-foreground">
                per {orderContext.unit}
              </p>
            </div>
          </div>
          <div className="text-center">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">
              Price Difference
            </Label>
            <div className="mt-1">
              {(() => {
                let badgeClass = "bg-gray-100 text-gray-800"
                if (priceComparison.isBelowMarket) {
                  badgeClass = "bg-green-100 text-green-800"
                } else if (priceComparison.isAboveMarket) {
                  badgeClass = "bg-red-100 text-red-800"
                }
                return (
                  <div
                    className={`inline-flex items-center rounded-full px-2 py-1 text-sm font-medium ${badgeClass}`}
                  >
                    {priceComparison.direction} {priceComparison.sign}
                    {priceComparison.percentage}%
                  </div>
                )
              })()}
              {(() => {
                let labelColor = "text-gray-600"
                if (priceComparison.isBelowMarket) {
                  labelColor = "text-green-600"
                } else if (priceComparison.isAboveMarket) {
                  labelColor = "text-red-600"
                }
                return (
                  <p className={`mt-1 text-xs font-medium ${labelColor}`}>
                    {priceComparison.label}
                  </p>
                )
              })()}
            </div>
          </div>
        </div>

        {/* Total Amount Impact */}
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-blue-900">
              Total Order Value:
            </span>
            <span className="text-lg font-bold text-blue-900">
              PKR {bid.totalAmount.toLocaleString()}
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-xs text-blue-700">vs Market Total:</span>
            {(() => {
              const marketTotal = currentMarketRate * orderContext.quantity
              const isSaving = bid.totalAmount < marketTotal
              const colorClass = isSaving ? "text-green-600" : "text-red-600"
              const verb = isSaving ? "Save" : "Pay"
              const amount = Math.abs(
                bid.totalAmount - marketTotal
              ).toLocaleString()
              return (
                <span className={`text-sm font-medium ${colorClass}`}>
                  {verb} PKR {amount}
                </span>
              )
            })()}
          </div>
        </div>

        {/* Other Bid Details */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm text-muted-foreground">Transport</Label>
            <p className="font-medium">
              {getTransportDisplay(bid.offersTransport)}
            </p>
          </div>
          <div>
            <Label className="text-sm text-muted-foreground">
              Fuel Contribution Request
            </Label>
            <p className="font-medium">
              {bid.fuelContributionRequest}% from buyer
            </p>
          </div>
          <div>
            <Label className="text-sm text-muted-foreground">
              Proposed Delivery
            </Label>
            <p className="font-medium">{bid.proposedDeliveryDate}</p>
          </div>
          <div>
            <Label className="text-sm text-muted-foreground">Farm Rating</Label>
            <p className="font-medium">⭐ {bid.farmRating}/5</p>
          </div>
        </div>

        <Separator />

        {/* Quick Actions */}
        {bid.status === "PENDING" && (
          <div className="flex gap-2">
            <Button
              className="flex-1 bg-green-600 hover:bg-green-700"
              disabled={isSubmitting}
              onClick={() => onBidAction("ACCEPT")}
            >
              <CheckCircle className="mr-2 size-4" />
              Accept Bid
            </Button>
            <Button
              className="flex-1"
              disabled={isSubmitting}
              variant="destructive"
              onClick={() => onBidAction("REJECT")}
            >
              <XCircle className="mr-2 size-4" />
              Reject Bid
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
