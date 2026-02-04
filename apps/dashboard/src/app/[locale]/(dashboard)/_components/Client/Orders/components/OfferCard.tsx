/* eslint-disable  import/order,  react/jsx-sort-props, sort-imports, no-nested-ternary,@typescript-eslint/no-unnecessary-condition*/
"use client"

import { useTranslation } from "react-i18next"

import { $Enums } from "@package/db"
import { Badge } from "@package/ui/badge"
import { Card, CardContent } from "@package/ui/card"
import { BUYER_SERVICE_FEE } from "@package/utils"

import { useAuth } from "@/hooks/useAuth"
import {
  formatDateTime,
  getOfferExpirationBanner,
} from "@/lib/buyerStatusAndDateUtils"
import { SellerRatingDisplay } from "../../../shared/SellerRatingDisplay"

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
  const { t } = useTranslation("negotiation")
  const { userQuery } = useAuth()
  const freeOrdersRemaining = userQuery.data?.freeOrdersRemaining ?? 0
  const hasFreeOrders = freeOrdersRemaining > 0
  const serviceFee = hasFreeOrders ? 0 : BUYER_SERVICE_FEE

  type SellerOfferProps = { pricePerUnit: number; unitLabel: string }
  function SellerOffer({ pricePerUnit, unitLabel }: SellerOfferProps) {
    return (
      <div className="rounded bg-gray-50 p-2 text-center">
        <p className="text-xs text-muted-foreground">
          {t("offerCard.sellersOffer")}
        </p>
        <p className="text-sm font-bold text-blue-600">PKR {pricePerUnit}</p>
        <p className="text-[10px] text-muted-foreground">/{unitLabel}</p>
      </div>
    )
  }
  type OfferHeaderProps = {
    farmName: string
    sellerName: string
    sellerRating: number | null
    sellerReviewCount?: number
    hasCounterOffer?: boolean
  }
  function OfferHeader({
    farmName,
    sellerName,
    sellerRating,
    sellerReviewCount,
    hasCounterOffer,
  }: OfferHeaderProps) {
    return (
      <div className="mb-3">
        <div className="mb-2 flex flex-col items-center">
          <div className="mb-2 flex w-full items-center justify-center gap-2">
            <h4 className="text-lg font-bold text-gray-900">{farmName}</h4>
            {hasCounterOffer && (
              <Badge className="shrink-0 whitespace-nowrap bg-yellow-500 text-xs text-white hover:bg-yellow-600">
                {t("offerCard.countered")}
              </Badge>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-center">
              <span className="whitespace-nowrap text-sm font-semibold text-gray-600">
                {sellerName}
              </span>
            </div>
            <div className="flex justify-center">
              <SellerRatingDisplay
                rating={sellerRating}
                reviewCount={sellerReviewCount ?? 0}
                size="md"
                variant="yellow"
                noReviewsYetLabel={t("offerCard.noReviewsYet")}
              />
            </div>
          </div>
        </div>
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
                      <span className="text-green-700">
                        {t("offerCard.orderAmount")}
                      </span>
                      <span className="font-medium text-green-800">
                        PKR {offer.totalAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-green-700">
                        {t("offerCard.serviceFee")}
                      </span>
                      {hasFreeOrders ? (
                        <div className="flex items-center gap-2">
                          <span className="font-medium line-through text-muted-foreground">
                            PKR {BUYER_SERVICE_FEE}
                          </span>
                          <span className="font-medium text-green-800">
                            PKR 0
                          </span>
                        </div>
                      ) : (
                        <span className="font-medium text-green-800">
                          PKR {BUYER_SERVICE_FEE}
                        </span>
                      )}
                    </div>
                    <div className="flex justify-between border-t border-green-300 pt-2 text-sm font-semibold">
                      <span className="text-green-900">
                        {t("offerCard.subtotal")}
                      </span>
                      <span className="text-green-900">
                        PKR {(offer.totalAmount + serviceFee).toLocaleString()}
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
          const time = banner.expiresAt
            ? formatDateTime(banner.expiresAt)
            : "N/A"
          const bannerLabel = !banner.expiresAt
            ? banner.isExpired
              ? t("expirationBanner.offerExpired")
              : t("expirationBanner.offerExpires")
            : banner.isExpired
              ? t("expirationBanner.expiredNotAcceptedBy", { time })
              : t("expirationBanner.urgentExpireBy", { time })
          return (
            <div className="px-4 pb-3">
              <div
                className={`rounded-md border px-3 py-2 text-xs ${banner.bannerClass}`}
              >
                {bannerLabel}
              </div>
            </div>
          )
        })()}
    </Card>
  )
}
