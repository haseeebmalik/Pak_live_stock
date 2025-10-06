"use client"

import { Badge } from "@package/ui/badge"
import { Card, CardContent } from "@package/ui/card"

import type { Bid as MockBid } from "@/lib/mock/orders"

import {
  getBidBadgeClass,
  getBidExpirationBanner,
  getBidStatusText,
  getEffectiveBidStatus,
} from "@/lib/buyerStatusAndDateUtils"
// Using native locale formatting for currency; central currency util not required

type Bid = MockBid

type BidCardProps = {
  bid: Bid
  isSelected: boolean
  onSelect: (bid: Bid) => void
  unitLabel?: string
}

export function BidCard({
  bid,
  isSelected,
  onSelect,
  unitLabel = "unit",
}: BidCardProps) {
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
          </div>
        </div>

        <div className="space-y-2">
          {/* Seller Offer */}
          {typeof bid.pricePerUnit === "number" &&
            Number.isFinite(bid.pricePerUnit) && (
              <div className="rounded bg-gray-50 p-2 text-center">
                <p className="text-xs text-muted-foreground">
                  Seller&apos;s Offer
                </p>
                <p className="text-sm font-bold text-blue-600">
                  PKR {bid.pricePerUnit}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  /{unitLabel}
                </p>
              </div>
            )}

          {/* Other Details */}
          <div className="space-y-1 border-t pt-2 text-sm text-muted-foreground">
            {typeof bid.totalAmount === "number" &&
              Number.isFinite(bid.totalAmount) && (
                <div className="flex justify-between">
                  <span>Total Amount:</span>
                  <span className="font-medium text-gray-900">
                    PKR {bid.totalAmount.toLocaleString()}
                  </span>
                </div>
              )}
            {/* removed inline expires display to avoid duplication */}
          </div>
        </div>
      </CardContent>
      {bid.status === "BID_PENDING" && (
        <div className="px-4 pb-3">
          <div className="mb-1 text-center text-xs text-muted-foreground">
            ⭐ {bid.farmRating.toFixed(1)}
          </div>
          {(() => {
            const banner = getBidExpirationBanner(bid.status, bid.expiresAt, {
              expiresAtIso: bid.expiresAt,
              createdAtIso: bid.createdAt,
            })
            if (!banner) return null
            return (
              <div
                className={`rounded-md border px-3 py-2 text-xs ${banner.bannerClass}`}
              >
                {banner.label}
              </div>
            )
          })()}
        </div>
      )}
    </Card>
  )
}
