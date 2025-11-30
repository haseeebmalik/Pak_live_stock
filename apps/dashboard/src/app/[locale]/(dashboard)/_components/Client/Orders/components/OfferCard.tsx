"use client"

import { $Enums } from "@package/db"
import { Badge } from "@package/ui/badge"
import { Card, CardContent } from "@package/ui/card"
import { BUYER_SERVICE_FEE } from "@package/utils"
import { Award } from "lucide-react"

import { getOfferExpirationBanner } from "@/lib/buyerStatusAndDateUtils"
import {
  formatSellerLevel,
  getSellerLevelStyle,
} from "@/lib/ui/sellerLevelStyles"

// Using native locale formatting for currency; central currency util not required

type Offer = {
  id: string
  orderId: string
  farmId: string
  farmName: string
  farmRating: number
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
  status: $Enums.OfferStatus
  offerAttemptNumber: number
  createdAt: string
  expiresAt: string
  sellerName: string
  sellerLevel: string
  sellerRating: number | null
  sellerReviewCount?: number
  hasCounterOffer?: boolean
}

type OfferCardProps = {
  offer: Offer
  isSelected: boolean
  onSelect: (offer: Offer) => void
  unitLabel?: string
}

export function OfferCard({
  offer,
  isSelected,
  onSelect,
  unitLabel = "unit",
}: OfferCardProps) {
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
  type OfferHeaderProps = {
    farmName: string
    sellerName: string
    sellerLevel: string
    sellerRating: number | null
    sellerReviewCount?: number
    hasCounterOffer?: boolean
  }
  function OfferHeader({
    farmName,
    sellerName,
    sellerLevel,
    sellerRating,
    sellerReviewCount,
    hasCounterOffer,
  }: OfferHeaderProps) {
    return (
      <div className="mb-3 flex items-start justify-between">
        <div className="flex-1">
          <div className="mb-2">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h4 className="text-lg font-bold text-gray-900">{farmName}</h4>
              {hasCounterOffer && (
                <Badge className="shrink-0 whitespace-nowrap bg-yellow-500 text-xs text-white hover:bg-yellow-600">
                  Counterd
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
  return (
    <Card
      className={`cursor-pointer transition-colors ${
        isSelected ? "border-primary" : ""
      }`}
      onClick={() => onSelect(offer)}
    >
      <CardContent className="p-4">
        <OfferHeader
          farmName={offer.farmName}
          hasCounterOffer={offer.hasCounterOffer}
          sellerLevel={offer.sellerLevel}
          sellerName={offer.sellerName}
          sellerRating={offer.sellerRating}
          sellerReviewCount={offer.sellerReviewCount}
        />

        <div className="space-y-2">
          {/* Seller Offer */}
          {typeof offer.pricePerUnit === "number" &&
            Number.isFinite(offer.pricePerUnit) && (
              <SellerOffer
                pricePerUnit={offer.pricePerUnit}
                unitLabel={unitLabel}
              />
            )}

          {/* Other Details */}
          <div className="space-y-2 border-t pt-2">
            {typeof offer.totalAmount === "number" &&
              Number.isFinite(offer.totalAmount) && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-3">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-green-700">Order Amount:</span>
                      <span className="font-medium text-green-800">
                        PKR {offer.totalAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-green-700">Service Fee:</span>
                      <span className="font-medium text-green-800">
                        PKR {BUYER_SERVICE_FEE}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-green-300 pt-2 text-sm font-semibold">
                      <span className="text-green-900">Subtotal:</span>
                      <span className="text-green-900">
                        PKR{" "}
                        {(
                          offer.totalAmount + BUYER_SERVICE_FEE
                        ).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            {/* removed inline expires display to avoid duplication */}
          </div>
        </div>
      </CardContent>
      {offer.status === $Enums.OfferStatus.OFFER_PENDING &&
        (() => {
          const banner = getOfferExpirationBanner(
            offer.status,
            offer.expiresAt,
            {
              expiresAtIso: offer.expiresAt,
              createdAtIso: offer.createdAt,
            }
          )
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
