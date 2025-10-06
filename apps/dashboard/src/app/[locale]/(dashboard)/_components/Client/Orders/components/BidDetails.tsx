"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { Separator } from "@package/ui/separator"
import { CheckCircle, XCircle } from "lucide-react"

import type { $Enums } from "@package/db"

import {
  getBidBadgeClass,
  getBidStatusText,
  getEffectiveBidStatus,
} from "@/lib/buyerStatusAndDateUtils"
// Using native locale formatting for currency; central currency util not required

type BidStatus = $Enums.BidStatus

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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{bid.farmName}</span>
          {(() => {
            const effective = getEffectiveBidStatus(
              bid.status,
              bid.expiresAt,
              bid.createdAt
            )
            return (
              <Badge className={`${getBidBadgeClass(effective)} text-xs`}>
                {getBidStatusText(effective)}
              </Badge>
            )
          })()}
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
          <div>
            <Label className="text-sm text-muted-foreground">Farm Rating</Label>
            <p className="font-medium">⭐ {bid.farmRating}/5</p>
          </div>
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
