"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { Separator } from "@package/ui/separator"
import { Award, CheckCircle, XCircle } from "lucide-react"

import type { ContractOffer as MockContractOffer } from "@/lib/mock/contracts"
import type { $Enums } from "@package/db"

import { getContractOfferExpirationBanner } from "@/lib/buyerStatusAndDateUtils"

// Fuel negotiation removed from schema – UI simplified

type ContractOffer = MockContractOffer

type ContractContext = {
  id: string
  productType: $Enums.FarmType
  quantityText: string
}

type ContractOfferDetailsProps = {
  offer: ContractOffer
  contractContext: ContractContext
  isSubmitting: boolean
  onOfferAction: (action: "ACCEPT" | "REJECT") => void
}

export function ContractOfferDetails({
  offer,
  contractContext,
  isSubmitting,
  onOfferAction,
}: ContractOfferDetailsProps) {
  const getTransportDisplay = (offersTransport: boolean) => {
    return offersTransport
      ? "Seller Provides Transport"
      : "Buyer Arranges Transport"
  }

  const formatSellerLevelLocal = (level: string) => {
    return level.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const getSellerLevelColor = () => {
    // Simple badge styling - keeping basic display
    return "bg-gradient-to-r from-blue-500 to-indigo-600 text-white border-blue-400 shadow-md"
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <div className="mb-2 flex flex-col items-center">
            <h3 className="mb-2 text-xl font-bold text-gray-900">
              {offer.farmName}
            </h3>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="text-sm font-semibold text-gray-600">
                {offer.sellerName}
              </span>
              <Badge
                className={`${getSellerLevelColor()} rounded-full border-0 px-3 py-1.5 text-xs font-bold shadow-md`}
              >
                <Award className="mr-1.5 size-3" />
                {formatSellerLevelLocal(offer.sellerLevel)}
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
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="rounded-lg bg-gray-50 p-4">
          <div className="text-center">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">
              Seller&apos;s Offer
            </Label>
            {typeof offer.pricePerUnit === "number" &&
            Number.isFinite(offer.pricePerUnit) ? (
              <div className="mt-1">
                <p className="text-2xl font-bold text-blue-600">
                  PKR {offer.pricePerUnit}
                </p>
                <p className="text-xs text-muted-foreground">
                  {(() => {
                    switch (contractContext.productType) {
                      case "CHICKEN":
                        return "/kg"
                      case "EGG":
                        return "/dozen"
                      case "MILK":
                        return "/liter"
                      default:
                        return ""
                    }
                  })()}
                </p>
              </div>
            ) : (
              <div className="mt-1 text-xs text-muted-foreground">
                Not specified
              </div>
            )}
          </div>
        </div>

        {(() => {
          const qtyMatch = (contractContext.quantityText || "").match(
            /([\d,.]+)/
          )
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
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-blue-900">
                    Order Value (per order):
                  </span>
                  <span className="text-lg font-bold text-blue-900">
                    {typeof orderValue === "number"
                      ? `PKR ${orderValue.toLocaleString()}`
                      : "-"}
                  </span>
                </div>
              </div>
            </div>
          )
        })()}

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3" />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <Label className="text-sm text-muted-foreground">Transport</Label>
            <p className="font-medium">
              {getTransportDisplay(offer.offersTransport)}
            </p>
          </div>

          {/* <div>
            <Label className="text-sm text-muted-foreground">Farm Rating</Label>
            <p className="font-medium">⭐ {offer.farmRating}/5</p>
          </div> */}
        </div>

        <Separator />

        {offer.status === "CONTRACT_OFFER_PENDING" && (
          <div className="flex gap-2">
            <Button
              className="flex-1 bg-green-600 hover:bg-green-700"
              disabled={isSubmitting}
              onClick={() => onOfferAction("ACCEPT")}
            >
              <CheckCircle className="mr-2 size-4" />
              Accept Offer
            </Button>
            <Button
              className="flex-1"
              disabled={isSubmitting}
              variant="destructive"
              onClick={() => onOfferAction("REJECT")}
            >
              <XCircle className="mr-2 size-4" />
              Reject Offer
            </Button>
          </div>
        )}

        {/* Expiration banner moved below buttons */}
        {offer.status === "CONTRACT_OFFER_PENDING" &&
          (() => {
            const banner = getContractOfferExpirationBanner(
              offer.status,
              offer.expiresAt,
              { expiresAtIso: offer.expiresAt, createdAtIso: offer.createdAt }
            )
            if (!banner) return null
            return (
              <div
                className={`mt-2 rounded-md border px-3 py-2 text-xs ${banner.bannerClass}`}
              >
                {banner.label}
              </div>
            )
          })()}
      </CardContent>
    </Card>
  )
}
