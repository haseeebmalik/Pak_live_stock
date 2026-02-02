/*eslint-disable import/order, sort-imports*/
"use client"

import { useTranslation } from "react-i18next"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { normalizeQuantityToProperUnits } from "@package/utils"
import {
  ArrowRight,
  CheckCircle,
  Clock,
  TrendingDown,
  TrendingUp,
  XCircle,
} from "lucide-react"

import type {
  SellerNegotiationContext,
  SellerOfferData,
} from "@/lib/sellerStatusAndDateUtils/negotiationUtils"

import {
  formatDateConsistent,
  formatDateTimeConsistent,
  formatDeliveryDate,
  formatTimeSlot,
} from "@/lib/sellerStatusAndDateUtils/dateUtils"

type SimpleCounterResponseProps = {
  order: SellerNegotiationContext
  offer: SellerOfferData
  isSubmitting: boolean
  onResponse: (action: "ACCEPT" | "REJECT") => void
}

export function SimpleCounterResponse({
  order,
  offer,
  isSubmitting,
  onResponse,
}: SimpleCounterResponseProps) {
  const { t } = useTranslation("negotiation")

  if (!offer.hasCounterOffer || !offer.counterPricePerUnit) {
    return null
  }

  const deliveryInfo = formatDeliveryDate(order.deliveryDate)

  // Time slot will be formatted with AM/PM using shared util with error handling

  const priceDifference = offer.counterPricePerUnit - offer.pricePerUnit
  const pricePercentageChange = (priceDifference / offer.pricePerUnit) * 100
  const totalDifference = (offer.counterTotalAmount || 0) - offer.totalAmount

  const getPriceChangeColor = () => {
    if (priceDifference > 0) return "text-green-600"
    if (priceDifference < 0) return "text-red-600"
    return "text-gray-600"
  }

  const getPriceChangeIcon = () => {
    if (priceDifference > 0) return <TrendingUp className="size-4" />
    if (priceDifference < 0) return <TrendingDown className="size-4" />
    return null
  }

  const getPriceChangeBadgeClass = () => {
    if (priceDifference > 0) return "bg-green-100 text-green-800"
    if (priceDifference < 0) return "bg-red-100 text-red-800"
    return "bg-gray-100 text-gray-800"
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Counter Offer Details */}
      <Card className="border-l-4 border-l-blue-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            {t("seller.counterResponse.buyersCounterOffer")}
            <Badge className="bg-blue-100 text-blue-800">
              {t("seller.counterResponse.new")}
            </Badge>
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {t("seller.counterResponse.subtitle")}
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Delivery Date & Time Slot */}
          <div className="rounded-md border border-blue-200 bg-blue-50 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="size-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">
                  {t("seller.counterResponse.delivery")}
                </span>
              </div>
              <Badge
                className="border-blue-300 bg-white text-blue-800"
                variant="outline"
              >
                {deliveryInfo.dayLabel}
              </Badge>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-blue-900">
                {formatDateConsistent(order.deliveryDate)}
              </span>
              <span className="text-blue-400">•</span>
              <Badge className="bg-blue-600 text-white">
                {order.deliveryTimeSlot
                  ? (() => {
                      try {
                        return formatTimeSlot(order.deliveryTimeSlot)
                      } catch (error) {
                        // Fallback to flexible if time slot formatting fails
                        return t("seller.counterResponse.flexible")
                      }
                    })()
                  : t("seller.counterResponse.flexible")}
              </Badge>
            </div>
          </div>

          {/* Total Quantity Information */}
          <div className="rounded-md border border-blue-200 bg-blue-50 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-blue-800">
                  {t("seller.counterResponse.totalQuantity")}
                </span>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-blue-900">
                  {(() => {
                    const normalizedQuantity = normalizeQuantityToProperUnits(
                      order.productType as "EGG" | "CHICKEN" | "MILK",
                      { value: order.quantity, unit: order.unit }
                    )
                    return `${normalizedQuantity.value} ${normalizedQuantity.unit}`
                  })()}
                </p>
              </div>
            </div>
          </div>
          {/* Price Comparison */}
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-md bg-gray-50 p-3">
                <p className="text-xs text-muted-foreground">
                  {t("seller.counterResponse.yourOffer")}
                </p>
                <p className="text-xl font-extrabold tracking-tight">
                  PKR {offer.pricePerUnit.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t("seller.counterResponse.perUnit", { unit: order.unit })}
                </p>
              </div>
              <div className="flex items-center justify-center">
                <ArrowRight className="size-5 text-muted-foreground" />
              </div>
              <div className="rounded-md border border-blue-200 bg-blue-50 p-3">
                <p className="text-xs text-blue-700">
                  {t("seller.counterResponse.counterOffer")}
                </p>
                <p className="text-xl font-extrabold tracking-tight text-blue-900">
                  PKR {offer.counterPricePerUnit.toLocaleString()}
                </p>
                <p className="text-xs text-blue-700">
                  {t("seller.counterResponse.perUnit", { unit: order.unit })}
                </p>
              </div>
            </div>

            {/* Price Change Analysis */}
            <div className="rounded-md bg-gray-50 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium">
                  {t("seller.counterResponse.change")}
                </span>
                <Badge
                  className={`${getPriceChangeBadgeClass()} flex items-center gap-1`}
                >
                  {getPriceChangeIcon()}
                  {priceDifference > 0 ? "+" : ""}PKR{" "}
                  {Math.abs(priceDifference).toLocaleString()} (
                  {pricePercentageChange > 0 ? "+" : ""}
                  {pricePercentageChange.toFixed(1)}%)
                </Badge>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {t("seller.counterResponse.totalImpact")}
                </span>
                <span className={`font-semibold ${getPriceChangeColor()}`}>
                  {totalDifference > 0 ? "+" : ""}PKR{" "}
                  {Math.abs(totalDifference).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Transport Comparison */}
          <div className="space-y-2">
            <p className="text-sm font-medium">
              {t("seller.counterResponse.transport")}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge
                className="border-gray-300 bg-white text-gray-800"
                variant="outline"
              >
                {offer.offersTransport
                  ? t("seller.counterResponse.yourOfferIncluded")
                  : t("seller.counterResponse.yourOfferNotIncluded")}
              </Badge>
              <Badge
                className={
                  offer.counterTransportOffer
                    ? "bg-blue-100 text-blue-800"
                    : "bg-gray-100 text-gray-800"
                }
              >
                {offer.counterTransportOffer
                  ? t("seller.counterResponse.buyerRequested")
                  : t("seller.counterResponse.buyerNotNeeded")}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Panel */}
      <Card className="border-l-4 border-l-amber-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle>{t("seller.counterResponse.yourResponse")}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {t("seller.counterResponse.acceptOrReject")}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Final Numbers */}
          <div className="rounded-md border border-blue-200 bg-blue-50 p-3">
            <p className="mb-2 text-sm font-medium text-blue-700">
              {t("seller.counterResponse.ifYouAccept")}
            </p>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm">
                  {t("seller.counterResponse.pricePerUnit", {
                    unit: order.unit,
                  })}
                </span>
                <span className="font-bold">
                  PKR {offer.counterPricePerUnit.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">
                  {t("seller.counterResponse.totalAmount")}
                </span>
                <span className="font-bold">
                  PKR {(offer.counterTotalAmount || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">
                  {t("seller.counterResponse.transport")}
                </span>
                <span className="font-bold">
                  {offer.counterTransportOffer
                    ? t("seller.counterResponse.youProvide")
                    : t("seller.counterResponse.buyerArranges")}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            <Button
              className="w-full bg-green-600 hover:bg-green-700"
              disabled={isSubmitting}
              size="lg"
              onClick={() => onResponse("ACCEPT")}
            >
              <CheckCircle className="mr-2 size-5" />
              {isSubmitting
                ? t("seller.counterResponse.processing")
                : t("seller.counterResponse.acceptCounterOffer")}
            </Button>

            <Button
              className="w-full"
              disabled={isSubmitting}
              size="lg"
              variant="destructive"
              onClick={() => onResponse("REJECT")}
            >
              <XCircle className="mr-2 size-5" />
              {isSubmitting
                ? t("seller.counterResponse.processing")
                : t("seller.counterResponse.rejectCounterOffer")}
            </Button>
          </div>

          {/* Additional Info */}
          <div className="space-y-1 text-xs text-muted-foreground">
            <p>• {t("seller.counterResponse.acceptingConfirms")}</p>
            <p>• {t("seller.counterResponse.rejectingEnds")}</p>
            <p>
              • {t("seller.counterResponse.counterOfferExpires")}{" "}
              {(() => {
                try {
                  return formatDateTimeConsistent(offer.expiresAt)
                } catch (error) {
                  // Fallback to invalid date if formatting fails
                  return t("seller.counterResponse.invalidDate")
                }
              })()}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
