"use client"

import { Badge } from "@package/ui/badge"
import { Card, CardContent } from "@package/ui/card"
import { Award } from "lucide-react"

import type { ContractOffer as MockContractOffer } from "@/lib/mock/contracts"

import { getContractOfferExpirationBanner } from "@/lib/buyerStatusAndDateUtils"
import { getSellerLevelStyle } from "@/lib/ui/sellerLevelStyles"

type ContractOffer = MockContractOffer

type ContractOfferCardProps = {
  offer: ContractOffer
  isSelected: boolean
  onSelect: (offer: ContractOffer) => void
  unitLabel?: string
  quantityText?: string
}

export function ContractOfferCard({
  offer,
  isSelected,
  onSelect,
  unitLabel = "unit",
  quantityText,
}: ContractOfferCardProps): JSX.Element {
  const extra = offer as unknown as {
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

  return (
    <Card
      className={`cursor-pointer ${isSelected ? "border-primary" : ""}`}
      onClick={() => onSelect(offer)}
    >
      <CardContent className="p-4">
        <div className="mb-3">
          <div className="mb-2">
            <h4 className="mb-2 text-lg font-bold text-gray-900">
              {offer.farmName}
            </h4>
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="text-sm font-semibold text-gray-600">
                {offer.sellerName}
              </span>
              <Badge
                className={`${getSellerLevelStyle(offer.sellerLevel).badgeClass} rounded-full border-0 px-2.5 py-1 text-xs font-bold shadow-md`}
              >
                <Award className="mr-1 size-3" />
                {formatSellerLevel(offer.sellerLevel)}
              </Badge>
              {offer.sellerReviewCount > 0 ? (
                <div className="flex items-center gap-1 rounded-full bg-yellow-50 px-2 py-0.5">
                  <span className="text-xs font-semibold text-yellow-700">
                    ⭐
                  </span>
                  <span className="text-xs font-semibold text-yellow-700">
                    {typeof offer.sellerRating === "number"
                      ? offer.sellerRating
                      : "-"}
                  </span>
                  <span className="text-[10px] font-semibold text-yellow-700">
                    ({offer.sellerReviewCount})
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5">
                  <span className="text-xs font-semibold text-gray-600">
                    ⭐
                  </span>
                  <span className="text-[10px] font-semibold text-gray-600">
                    No reviews yet
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="grid grid-cols-1 gap-2 rounded bg-gray-50 p-2">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">
                Seller&apos;s Offer
              </p>
              <p className="text-sm font-bold text-blue-600">
                PKR {offer.pricePerUnit}
              </p>
              <p className="text-[10px] text-muted-foreground">/{unitLabel}</p>
            </div>
          </div>

          <div className="space-y-1 border-t pt-2 text-sm text-muted-foreground">
            {(() => {
              const qtyMatch = (quantityText || "").match(/([\d,.]+)/)
              const quantity = qtyMatch
                ? parseFloat(qtyMatch[1].replace(/,/g, ""))
                : undefined
              const orderValue =
                typeof quantity === "number" &&
                Number.isFinite(quantity) &&
                typeof offer.pricePerUnit === "number"
                  ? Math.round(quantity * offer.pricePerUnit)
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
      {offer.status === "CONTRACT_OFFER_PENDING" && (
        <div className="px-4 pb-3">
          {(() => {
            const banner = getContractOfferExpirationBanner(
              offer.status,
              offer.expiresAt,
              { expiresAtIso: offer.expiresAt, createdAtIso: offer.createdAt }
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
