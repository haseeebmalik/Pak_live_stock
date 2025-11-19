"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { Separator } from "@package/ui/separator"
import { Award, CheckCircle, XCircle } from "lucide-react"

import type { $Enums } from "@package/db"

import {
  formatSellerLevel,
  getSellerLevelStyle,
} from "@/lib/ui/sellerLevelStyles"

// Removed status calculations from details header
// Using native locale formatting for currency; central currency util not required

type BidStatus = $Enums.BidStatus

type BidHeaderProps = {
  farmName: string
  sellerName: string
  sellerLevel: string
  sellerRating: number | null
  sellerReviewCount?: number
  hasCounterOffer?: boolean
}

function BidHeader({
  farmName,
  sellerName,
  sellerLevel,
  sellerRating,
  sellerReviewCount,
  hasCounterOffer,
}: BidHeaderProps) {
  return (
    <div className="mb-3 flex items-start justify-between">
      <div className="flex-1">
        <div className="mb-2">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h4 className="text-lg font-bold text-gray-900">{farmName}</h4>
            {hasCounterOffer && (
              <Badge className="shrink-0 whitespace-nowrap bg-yellow-500 text-xs text-white hover:bg-yellow-600">
                Countered
              </Badge>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="whitespace-nowrap text-sm font-semibold text-gray-600">
                {sellerName}
              </span>
              <Badge
                className={`${getSellerLevelStyle(sellerLevel).badgeClass} shrink-0 whitespace-nowrap rounded-full border-0 px-2.5 py-1 text-xs font-bold shadow-md`}
              >
                <Award className="mr-1 size-3" />
                {formatSellerLevel(sellerLevel)}
              </Badge>
            </div>
            <div className="flex justify-center">
              {(sellerReviewCount ?? 0) > 0 ? (
                <div className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-yellow-50 px-2 py-0.5">
                  <span className="text-sm font-semibold text-yellow-700">
                    ⭐
                  </span>
                  <span className="text-sm font-semibold text-yellow-700">
                    {typeof sellerRating === "number" ? sellerRating : "-"}
                  </span>
                  <span className="text-xs font-semibold text-yellow-700">
                    ({sellerReviewCount})
                  </span>
                </div>
              ) : (
                <div className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-gray-100 px-2 py-0.5">
                  <span className="text-sm font-semibold text-gray-600">
                    ⭐
                  </span>
                  <span className="text-xs font-semibold tracking-normal text-gray-600">
                    No reviews yet
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Removed status badge for cleaner mini card UI */}
    </div>
  )
}

type Bid = {
  id: string
  orderId: string
  farmName: string
  farmLocation?: string | null
  farmProvince?: string | null
  farmDistrict?: string | null
  farmTehsil?: string | null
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
  sellerRating: number | null
  sellerReviewCount?: number
}

type OrderContext = {
  id: string
  productType: $Enums.FarmType
  subtype: string
  quantity: number
  unit: string
}

type BidDetailsProps = {
  bid: Bid & { hasCounterOffer?: boolean }
  orderContext: OrderContext
  isSubmitting: boolean
  isAccepting?: boolean
  isRejecting?: boolean
  hideActions?: boolean
  onBidAction: (action: "ACCEPT" | "REJECT") => void
}

export function BidDetails({
  bid,
  orderContext,
  isSubmitting,
  isAccepting,
  isRejecting,
  hideActions,
  onBidAction,
}: BidDetailsProps) {
  // Get transport display
  const getTransportDisplay = (offersTransport: boolean) => {
    return offersTransport
      ? "Seller Provides Transport"
      : "Buyer Arranges Transport"
  }

  const capitalizeFirst = (value?: string | null): string => {
    if (!value) return ""
    const lower = value.toLowerCase()
    return lower.charAt(0).toUpperCase() + lower.slice(1)
  }

  // Formatting and color are now handled by shared sellerLevelStyles util

  return (
    <Card>
      <CardHeader>
        <BidHeader
          farmName={bid.farmName}
          hasCounterOffer={bid.hasCounterOffer}
          sellerLevel={bid.sellerLevel}
          sellerName={bid.sellerName}
          sellerRating={bid.sellerRating}
          sellerReviewCount={bid.sellerReviewCount}
        />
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
          {(bid.farmTehsil || bid.farmDistrict || bid.farmProvince) && (
            <div>
              <Label className="text-sm text-muted-foreground">
                Farm Location
              </Label>
              <p className="truncate font-medium">
                {[
                  bid.farmTehsil,
                  bid.farmDistrict,
                  bid.farmProvince
                    ? capitalizeFirst(bid.farmProvince)
                    : undefined,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </div>
          )}
          {bid.farmLocation && (
            <div className="flex items-end justify-start">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  window.open(bid.farmLocation as string, "_blank")
                }
              >
                View on Map
              </Button>
            </div>
          )}
          {/* Seller Reviews moved to header next to seller level */}
        </div>

        <Separator />

        {/* Quick Actions */}
        {bid.status === "BID_PENDING" && !hideActions && (
          <div className="flex gap-2">
            <Button
              className="flex-1 bg-green-600 hover:bg-green-700"
              disabled={isSubmitting}
              onClick={() => onBidAction("ACCEPT")}
            >
              <CheckCircle className="mr-2 size-4" />
              {isAccepting ? "Accepting..." : "Accept Offer"}
            </Button>
            <Button
              className="flex-1"
              disabled={isSubmitting}
              variant="destructive"
              onClick={() => onBidAction("REJECT")}
            >
              <XCircle className="mr-2 size-4" />
              {isRejecting ? "Rejecting..." : "Reject Offer"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
