"use client"

import { Badge } from "@package/ui/badge"
import { Card, CardContent } from "@package/ui/card"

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

type BidCardProps = {
  bid: Bid
  isSelected: boolean
  currentMarketRate: number
  onSelect: (bid: Bid) => void
}

export function BidCard({
  bid,
  isSelected,
  currentMarketRate,
  onSelect,
}: BidCardProps) {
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

  const getPriceComparison = () => {
    const isBelowMarket = bid.pricePerUnit < currentMarketRate
    const isAboveMarket = bid.pricePerUnit > currentMarketRate
    const percentage = Math.abs(
      ((bid.pricePerUnit - currentMarketRate) / currentMarketRate) * 100
    ).toFixed(1)

    let direction = "="
    let sign = ""
    let label = "At Market"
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
    <Card
      className={`cursor-pointer transition-colors ${
        isSelected ? "border-primary" : ""
      }`}
      onClick={() => onSelect(bid)}
    >
      <CardContent className="p-4">
        <div className="mb-2 flex items-start justify-between">
          <h4 className="font-semibold">{bid.farmName}</h4>
          <div className="text-right">
            <Badge className={getStatusBadge(bid.status)}>
              {bid.status === "PENDING" ? "Awaiting Response" : bid.status}
            </Badge>
            <p className="mt-1 text-xs text-muted-foreground">
              Attempt #{bid.bidAttemptNumber}/3
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {/* Price Comparison */}
          <div className="grid grid-cols-2 gap-2 rounded bg-gray-50 p-2">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">
                Seller&apos;s Price
              </p>
              <p className="text-sm font-bold text-blue-600">
                PKR {bid.pricePerUnit}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Market Price</p>
              <p className="text-sm font-bold text-green-600">
                PKR {currentMarketRate}
              </p>
            </div>
          </div>

          {/* Price Difference Badge */}
          <div className="text-center">
            <div
              className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${(() => {
                if (priceComparison.isBelowMarket)
                  return "bg-green-100 text-green-800"
                if (priceComparison.isAboveMarket)
                  return "bg-red-100 text-red-800"
                return "bg-gray-100 text-gray-800"
              })()}`}
            >
              {priceComparison.direction}
              {priceComparison.sign}
              {priceComparison.percentage}%{priceComparison.label}
            </div>
          </div>

          {/* Other Details */}
          <div className="space-y-1 border-t pt-2 text-sm text-muted-foreground">
            <div className="flex justify-between">
              <span>Total Amount:</span>
              <span className="font-medium text-gray-900">
                PKR {bid.totalAmount.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Expires:</span>
              <span className="font-medium text-orange-600">
                {bid.expiresAt}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
