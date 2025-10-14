"use client"

import { Badge } from "@package/ui/badge"
import { Card, CardContent } from "@package/ui/card"
import { Award } from "lucide-react"

import type { Bid as MockBid } from "@/lib/mock/orders"

import { getBidExpirationBanner } from "@/lib/buyerStatusAndDateUtils"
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
  const formatSellerLevel = (level: string) => {
    return level.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const getSellerLevelColor = (level: string) => {
    const normalizedLevel = level.toLowerCase()
    if (
      normalizedLevel.includes("premium") ||
      normalizedLevel.includes("gold") ||
      normalizedLevel.includes("top rated") ||
      normalizedLevel.includes("top_rated") ||
      normalizedLevel === "top_rated"
    ) {
      return "bg-gradient-to-r from-amber-500 to-amber-600 text-white border-amber-400 shadow-lg"
    } else if (
      normalizedLevel.includes("silver") ||
      normalizedLevel.includes("professional")
    ) {
      return "bg-gradient-to-r from-slate-500 to-gray-500 text-white border-slate-400 shadow-md"
    } else if (
      normalizedLevel.includes("bronze") ||
      normalizedLevel.includes("standard")
    ) {
      return "bg-gradient-to-r from-orange-500 to-amber-500 text-white border-orange-400 shadow-md"
    } else if (
      normalizedLevel.includes("verified") ||
      normalizedLevel.includes("trusted")
    ) {
      return "bg-gradient-to-r from-emerald-500 to-green-500 text-white border-emerald-400 shadow-lg"
    } else {
      return "bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-blue-400 shadow-md"
    }
  }
  type SellerOfferProps = { pricePerUnit: number; unitLabel: string }
  function SellerOffer({ pricePerUnit, unitLabel }: SellerOfferProps) {
    return (
      <div className="rounded bg-gray-50 p-2 text-center">
        <p className="text-xs text-muted-foreground">Seller&apos;s Offer</p>
        <p className="text-sm font-bold text-blue-600">PKR {pricePerUnit}</p>
        <p className="text-[10px] text-muted-foreground">/{unitLabel}</p>
      </div>
    )
  }
  type BidHeaderProps = {
    farmName: string
    sellerName: string
    sellerLevel: string
  }
  function BidHeader({ farmName, sellerName, sellerLevel }: BidHeaderProps) {
    return (
      <div className="mb-3 flex items-start justify-between">
        <div className="flex-1">
          <div className="mb-2">
            <h4 className="mb-2 text-lg font-bold text-gray-900">{farmName}</h4>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-600">
                {sellerName}
              </span>
              <Badge
                className={`${getSellerLevelColor(sellerLevel)} rounded-full border-0 px-2.5 py-1 text-xs font-bold shadow-md`}
              >
                <Award className="mr-1 size-3" />
                {formatSellerLevel(sellerLevel)}
              </Badge>
            </div>
          </div>
        </div>
        {/* Removed status badge for cleaner mini card UI */}
      </div>
    )
  }
  return (
    <Card
      className={`cursor-pointer transition-colors ${
        isSelected ? "border-primary" : ""
      }`}
      onClick={() => onSelect(bid)}
    >
      <CardContent className="p-4">
        <BidHeader
          farmName={bid.farmName}
          sellerLevel={bid.sellerLevel}
          sellerName={bid.sellerName}
        />

        <div className="space-y-2">
          {/* Seller Offer */}
          {typeof bid.pricePerUnit === "number" &&
            Number.isFinite(bid.pricePerUnit) && (
              <SellerOffer
                pricePerUnit={bid.pricePerUnit}
                unitLabel={unitLabel}
              />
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
      {bid.status === "BID_PENDING" &&
        (() => {
          const banner = getBidExpirationBanner(bid.status, bid.expiresAt, {
            expiresAtIso: bid.expiresAt,
            createdAtIso: bid.createdAt,
          })
          if (!banner) return null
          return (
            <div className="px-4 pb-3">
              <div
                className={`rounded-md border px-3 py-2 text-xs ${banner.bannerClass}`}
              >
                {banner.label}
              </div>
            </div>
          )
        })()}
    </Card>
  )
}
