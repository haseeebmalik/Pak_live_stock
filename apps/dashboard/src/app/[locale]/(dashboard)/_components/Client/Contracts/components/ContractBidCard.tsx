"use client"

import { Badge } from "@package/ui/badge"
import { Card, CardContent } from "@package/ui/card"
import { Award, Star } from "lucide-react"

import type { ContractBid as MockContractBid } from "@/lib/mock/contracts"

import { getContractBidExpirationBanner } from "@/lib/buyerStatusAndDateUtils"

type ContractBid = MockContractBid

type ContractBidCardProps = {
  bid: ContractBid
  isSelected: boolean
  onSelect: (bid: ContractBid) => void
  unitLabel?: string
  quantityText?: string
}

export function ContractBidCard({
  bid,
  isSelected,
  onSelect,
  unitLabel = "unit",
  quantityText,
}: ContractBidCardProps): JSX.Element {
  const extra = bid as unknown as {
    agreesWithBuyerDates?: boolean
    proposedStartDate?: string
    proposedEndDate?: string
    proposedDeliveryTimeSlot?: {
      startTime: string
      endTime: string
      timezone: string
    }
  }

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

  return (
    <Card
      className={`cursor-pointer ${isSelected ? "border-primary" : ""}`}
      onClick={() => onSelect(bid)}
    >
      <CardContent className="p-4">
        <div className="mb-3">
          <div className="mb-2">
            <h4 className="mb-2 text-lg font-bold text-gray-900">
              {bid.farmName}
            </h4>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-600">
                {bid.sellerName}
              </span>
              <Badge
                className={`${getSellerLevelColor(bid.sellerLevel)} rounded-full border-0 px-2.5 py-1 text-xs font-bold shadow-md`}
              >
                <Award className="mr-1 size-3" />
                {formatSellerLevel(bid.sellerLevel)}
              </Badge>
            </div>
            {/* Seller Rating Display */}
            <div className="mt-1 flex items-center gap-2">
              <div className="flex items-center gap-1">
                <Star className="size-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-semibold text-gray-800">
                  {bid.sellerRating}
                </span>
                <span className="text-xs text-gray-500">
                  ({bid.sellerReviewCount} reviews)
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {Number.isFinite(bid.pricePerUnit) && (
            <div className="grid grid-cols-1 gap-2 rounded bg-gray-50 p-2">
              <div className="text-center">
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
            </div>
          )}

          <div className="space-y-1 border-t pt-2 text-sm text-muted-foreground">
            {(() => {
              const qtyMatch = (quantityText || "").match(/([\d,.]+)/)
              const quantity = qtyMatch
                ? parseFloat(qtyMatch[1].replace(/,/g, ""))
                : undefined
              const orderValue =
                typeof quantity === "number" &&
                Number.isFinite(quantity) &&
                typeof bid.pricePerUnit === "number"
                  ? Math.round(quantity * bid.pricePerUnit)
                  : undefined
              return (
                <div className="flex justify-between">
                  <span>Order Value:</span>
                  <span className="font-medium text-gray-900">
                    {typeof orderValue === "number"
                      ? `PKR ${orderValue.toLocaleString()}`
                      : "-"}
                  </span>
                </div>
              )
            })()}
            {extra.agreesWithBuyerDates ? (
              <div className="flex justify-between">
                <span>Dates:</span>
                <span className="font-medium text-gray-900">
                  Agrees with buyer
                </span>
              </div>
            ) : (
              <>
                {extra.proposedStartDate && (
                  <div className="flex justify-between">
                    <span>Proposed Start:</span>
                    <span className="font-medium text-gray-900">
                      {extra.proposedStartDate}
                    </span>
                  </div>
                )}
                {extra.proposedEndDate && (
                  <div className="flex justify-between">
                    <span>Proposed End:</span>
                    <span className="font-medium text-gray-900">
                      {extra.proposedEndDate}
                    </span>
                  </div>
                )}
                {extra.proposedDeliveryTimeSlot && (
                  <div className="flex justify-between">
                    <span>Time Slot:</span>
                    <span className="font-medium text-gray-900">
                      {extra.proposedDeliveryTimeSlot.startTime} -{" "}
                      {extra.proposedDeliveryTimeSlot.endTime}{" "}
                      {extra.proposedDeliveryTimeSlot.timezone}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </CardContent>
      {bid.status === "CONTRACT_BID_PENDING" && (
        <div className="px-4 pb-3">
          {(() => {
            const banner = getContractBidExpirationBanner(
              bid.status,
              bid.expiresAt,
              { expiresAtIso: bid.expiresAt, createdAtIso: bid.createdAt }
            )
            if (!banner) return null
            return (
              <div
                className={`mt-0 rounded-md border px-3 py-2 text-xs ${banner.bannerClass}`}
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
