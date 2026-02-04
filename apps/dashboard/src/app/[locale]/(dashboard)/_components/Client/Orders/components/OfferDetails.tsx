/*eslint-disable import/order, react/jsx-sort-props */
"use client"

import { useTranslation } from "react-i18next"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { Separator } from "@package/ui/separator"
import { BUYER_SERVICE_FEE } from "@package/utils"
import { CheckCircle, XCircle } from "lucide-react"

import { useAuth } from "@/hooks/useAuth"

import type { $Enums } from "@package/db"

import { SellerRatingDisplay } from "../../../shared/SellerRatingDisplay"

// Removed status calculations from details header
// Using native locale formatting for currency; central currency util not required

type OfferStatus = $Enums.OfferStatus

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
  counteredLabel,
  noReviewsYetLabel,
}: OfferHeaderProps & {
  counteredLabel: string
  noReviewsYetLabel: string
}) {
  return (
    <div className="mb-3">
      <div className="mb-2 flex flex-col items-center">
        <div className="mb-2 flex w-full items-center justify-center gap-2">
          <h4 className="text-lg font-bold text-gray-900">{farmName}</h4>
          {hasCounterOffer && (
            <Badge className="shrink-0 whitespace-nowrap bg-yellow-500 text-xs text-white hover:bg-yellow-600">
              {counteredLabel}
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
              noReviewsYetLabel={noReviewsYetLabel}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

type Offer = {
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
  status: OfferStatus
  offerAttemptNumber: number
  expiresAt: string
  createdAt: string
  sellerName: string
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

type OfferDetailsProps = {
  offer: Offer & { hasCounterOffer?: boolean }
  orderContext: OrderContext
  isSubmitting: boolean
  isAccepting?: boolean
  isRejecting?: boolean
  hideActions?: boolean
  onOfferAction: (action: "ACCEPT" | "REJECT") => void
}

export function OfferDetails({
  offer,
  orderContext,
  isSubmitting,
  isAccepting,
  isRejecting,
  hideActions,
  onOfferAction,
}: OfferDetailsProps) {
  const { t } = useTranslation("negotiation")
  const { userQuery } = useAuth()
  const freeOrdersRemaining = userQuery.data?.freeOrdersRemaining ?? 0
  const hasFreeOrders = freeOrdersRemaining > 0
  const serviceFee = hasFreeOrders ? 0 : BUYER_SERVICE_FEE

  // Get transport display
  const getTransportDisplay = (offersTransport: boolean) => {
    return offersTransport
      ? t("offerDetails.sellerProvidesTransport")
      : t("offerDetails.buyerArrangesTransport")
  }

  const capitalizeFirst = (value?: string | null): string => {
    if (!value) return ""
    const lower = value.toLowerCase()
    return lower.charAt(0).toUpperCase() + lower.slice(1)
  }

  return (
    <Card>
      <CardHeader>
        <OfferHeader
          counteredLabel={t("offerDetails.countered")}
          noReviewsYetLabel={t("offerDetails.noReviewsYet")}
          farmName={offer.farmName}
          hasCounterOffer={offer.hasCounterOffer}
          sellerName={offer.sellerName}
          sellerRating={offer.sellerRating}
          sellerReviewCount={offer.sellerReviewCount}
        />
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Seller's Offer Section */}
        <div className="rounded-lg bg-gray-50 p-4">
          <div className="text-center">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">
              {t("offerDetails.sellersOffer")}
            </Label>
            {typeof offer.pricePerUnit === "number" &&
            Number.isFinite(offer.pricePerUnit) ? (
              <div className="mt-1">
                <p className="text-2xl font-bold text-blue-600">
                  PKR {offer.pricePerUnit}
                </p>
                <p className="text-xs text-muted-foreground">
                  /{orderContext.unit}
                </p>
              </div>
            ) : (
              <div className="mt-1 text-xs text-muted-foreground">
                {t("offerDetails.notSpecified")}
              </div>
            )}
          </div>
        </div>

        {/* Total Amount Impact */}
        {typeof offer.totalAmount === "number" &&
          Number.isFinite(offer.totalAmount) && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-green-700">
                    {t("offerDetails.orderAmount")}
                  </span>
                  <span className="text-base font-semibold text-green-800">
                    PKR {offer.totalAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-green-700">
                    {t("offerDetails.serviceFee")}
                  </span>
                  {hasFreeOrders ? (
                    <div className="flex items-center gap-2">
                      <span className="text-base font-semibold line-through text-muted-foreground">
                        PKR {BUYER_SERVICE_FEE}
                      </span>
                      <span className="text-base font-semibold text-green-800">
                        PKR 0
                      </span>
                    </div>
                  ) : (
                    <span className="text-base font-semibold text-green-800">
                      PKR {BUYER_SERVICE_FEE}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between border-t border-green-300 pt-3">
                  <span className="text-base font-semibold text-green-900">
                    {t("offerDetails.subtotal")}
                  </span>
                  <span className="text-xl font-bold text-green-900">
                    PKR {(offer.totalAmount + serviceFee).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}

        {/* Other Offer Details */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <Label className="text-sm text-muted-foreground">
              {t("offerDetails.transport")}
            </Label>
            <p className="font-medium">
              {getTransportDisplay(offer.offersTransport)}
            </p>
          </div>
          {(offer.farmTehsil || offer.farmDistrict || offer.farmProvince) && (
            <div>
              <Label className="text-sm text-muted-foreground">
                {t("offerDetails.farmLocation")}
              </Label>
              <p className="truncate font-medium">
                {[
                  offer.farmTehsil,
                  offer.farmDistrict,
                  offer.farmProvince
                    ? capitalizeFirst(offer.farmProvince)
                    : undefined,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </div>
          )}
          {offer.farmLocation && (
            <div className="flex items-end justify-start">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  window.open(offer.farmLocation as string, "_blank")
                }
              >
                {t("offerDetails.viewOnMap")}
              </Button>
            </div>
          )}
          {/* Seller Reviews moved to header */}
        </div>

        <Separator />

        {/* Quick Actions */}
        {offer.status === "OFFER_PENDING" && !hideActions && (
          <div className="flex gap-2">
            <Button
              className="flex-1 bg-green-600 hover:bg-green-700"
              disabled={isSubmitting}
              onClick={() => onOfferAction("ACCEPT")}
            >
              <CheckCircle className="mr-2 size-4" />
              {isAccepting
                ? t("offerDetails.accepting")
                : t("offerDetails.acceptOffer")}
            </Button>
            <Button
              className="flex-1"
              disabled={isSubmitting}
              variant="destructive"
              onClick={() => onOfferAction("REJECT")}
            >
              <XCircle className="mr-2 size-4" />
              {isRejecting
                ? t("offerDetails.rejecting")
                : t("offerDetails.rejectOffer")}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
