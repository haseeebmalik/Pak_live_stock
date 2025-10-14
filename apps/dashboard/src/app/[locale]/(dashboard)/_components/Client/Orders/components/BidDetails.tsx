"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { Separator } from "@package/ui/separator"
import { Award, CheckCircle, XCircle } from "lucide-react"

import type { $Enums } from "@package/db"

// Removed status calculations from details header
// Using native locale formatting for currency; central currency util not required

type BidStatus = $Enums.BidStatus

type BidHeaderProps = {
  farmName: string
  sellerName: string
  sellerLevel: string
  getSellerLevelColor: (level: string) => string
  formatSellerLevel: (level: string) => string
}

function BidHeader({
  farmName,
  sellerName,
  sellerLevel,
  getSellerLevelColor,
  formatSellerLevel,
}: BidHeaderProps) {
  return (
    <div className="flex-1">
      <div className="mb-2">
        <h3 className="mb-2 text-xl font-bold text-gray-900">{farmName}</h3>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-gray-600">
            {sellerName}
          </span>
          <Badge
            className={`${getSellerLevelColor(sellerLevel)} rounded-full border-0 px-3 py-1.5 text-xs font-bold shadow-md`}
          >
            <Award className="mr-1.5 size-3" />
            {formatSellerLevel(sellerLevel)}
          </Badge>
        </div>
      </div>
    </div>
  )
}

type Bid = {
  id: string
  orderId: string
  farmName: string
  farmRating: number
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
  status: BidStatus
  bidAttemptNumber: number
  expiresAt: string
  createdAt: string
  sellerName: string
  sellerLevel: string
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
  isSubmitting: boolean
  onBidAction: (action: "ACCEPT" | "REJECT") => void
}

export function BidDetails({
  bid,
  orderContext,
  isSubmitting,
  onBidAction,
}: BidDetailsProps) {
  // Get transport display
  const getTransportDisplay = (offersTransport: boolean) => {
    return offersTransport
      ? "Seller Provides Transport"
      : "Buyer Arranges Transport"
  }

  const formatSellerLevel = (level: string) => {
    switch (level) {
      case "NEW_SELLER":
        return "New Seller"
      case "LEVEL_1":
        return "Level 1"
      case "LEVEL_2":
        return "Level 2"
      case "TOP_RATED":
        return "Top Rated"
      case "ACE":
        return "Ace"
      default:
        return level.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
    }
  }

  const getSellerLevelColor = (level: string) => {
    switch (level) {
      case "NEW_SELLER":
        return "bg-gradient-to-r from-gray-500 to-gray-600 text-white border-gray-400 shadow-md"
      case "LEVEL_1":
        return "bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-blue-400 shadow-md"
      case "LEVEL_2":
        return "bg-gradient-to-r from-emerald-500 to-green-500 text-white border-emerald-400 shadow-lg"
      case "TOP_RATED":
        return "bg-gradient-to-r from-amber-500 to-amber-600 text-white border-amber-400 shadow-lg"
      case "ACE":
        return "bg-gradient-to-r from-amber-500 to-yellow-500 text-white border-amber-400 shadow-lg"
      default:
        return "bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-blue-400 shadow-md"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <BidHeader
            farmName={bid.farmName}
            formatSellerLevel={formatSellerLevel}
            getSellerLevelColor={getSellerLevelColor}
            sellerLevel={bid.sellerLevel}
            sellerName={bid.sellerName}
          />
          {/* Status badge removed from details header */}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Seller's Offer Section */}
        <div className="rounded-lg bg-gray-50 p-4">
          <div className="text-center">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">
              Seller&apos;s Offer
            </Label>
            {typeof bid.pricePerUnit === "number" &&
            Number.isFinite(bid.pricePerUnit) ? (
              <div className="mt-1">
                <p className="text-2xl font-bold text-blue-600">
                  PKR {bid.pricePerUnit}
                </p>
                <p className="text-xs text-muted-foreground">
                  /{orderContext.unit}
                </p>
              </div>
            ) : (
              <div className="mt-1 text-xs text-muted-foreground">
                Not specified
              </div>
            )}
          </div>
        </div>

        {/* Total Amount Impact */}
        {typeof bid.totalAmount === "number" &&
          Number.isFinite(bid.totalAmount) && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-blue-900">
                  Total Order Value:
                </span>
                <span className="text-lg font-bold text-blue-900">
                  PKR {bid.totalAmount.toLocaleString()}
                </span>
              </div>
            </div>
          )}

        {/* Other Bid Details */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <Label className="text-sm text-muted-foreground">Transport</Label>
            <p className="font-medium">
              {getTransportDisplay(bid.offersTransport)}
            </p>
          </div>
          {/* <div>
            <Label className="text-sm text-muted-foreground">Farm Rating</Label>
            <p className="font-medium">⭐ {bid.farmRating}/5</p>
          </div> */}
        </div>

        <Separator />

        {/* Quick Actions */}
        {bid.status === "BID_PENDING" && (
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
