/*eslint-disable import/order */
"use client"

import { useTranslation } from "react-i18next"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { Slider } from "@package/ui/slider"
import { Switch } from "@package/ui/switch"
import { BUYER_SERVICE_FEE } from "@package/utils"
import { MessageSquare } from "lucide-react"

import { useAuth } from "@/hooks/useAuth"

import type { $Enums } from "@package/db"

// Fuel negotiation removed from schema – UI simplified

type OfferStatus = $Enums.OfferStatus

type Offer = {
  id: string
  farmName: string
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
  status: OfferStatus
  expiresAt: string
  createdAt: string
}

type OrderContext = {
  id: string
  productType: $Enums.FarmType
  subtype: string
  quantity: number
  unit: string
  // Buyer's original offer price if available
  pricePerUnit?: number
  hasOwnVehicle?: boolean // Original transport choice from order creation
}

type CounterOfferPanelProps = {
  offer: Offer
  orderContext: OrderContext
  counterPrice: number[]
  counterTransport: boolean
  isSubmitting: boolean
  onPriceChange: (value: number[]) => void
  onTransportChange: (value: boolean) => void
  onSubmit: () => void
}

export function CounterOfferPanel({
  offer,
  orderContext,
  counterPrice,
  counterTransport,
  isSubmitting,
  onPriceChange,
  onTransportChange,
  onSubmit,
}: CounterOfferPanelProps) {
  const { t } = useTranslation("negotiation")
  const { userQuery } = useAuth()
  const freeOrdersRemaining = userQuery.data?.freeOrdersRemaining ?? 0
  const hasFreeOrders = freeOrdersRemaining > 0
  const serviceFee = hasFreeOrders ? 0 : BUYER_SERVICE_FEE

  // Get price range for counter-offer
  const getPriceRange = () => {
    const buyerOffer = orderContext.pricePerUnit ?? offer.pricePerUnit
    const min = Math.max(0, Math.floor(offer.pricePerUnit - 100))
    const max = Math.max(min + 5, Math.floor(buyerOffer + 100))
    return {
      min,
      max,
      step: 1,
    }
  }

  const priceRange = getPriceRange()

  const getPriceComparison = (price: number) => {
    const isBelowOffer = price < offer.pricePerUnit
    const isAboveOffer = price > offer.pricePerUnit
    // Round to 2 decimal places to avoid floating point precision errors
    const rawDiff = Math.abs(price - offer.pricePerUnit)
    const offerDiff = Math.round(rawDiff * 100) / 100

    return {
      isBelowMarket: false,
      isAboveMarket: false,
      isBelowOffer,
      isAboveOffer,
      marketDiff: 0,
      offerDiff,
      marketPercentage: "0.0",
      offerPercentage: Math.abs(
        ((price - offer.pricePerUnit) / offer.pricePerUnit) * 100
      ).toFixed(1),
    }
  }

  const priceComparison = getPriceComparison(counterPrice[0])

  // Helper functions to avoid nested ternaries
  const getPriceComparisonColor = () => {
    if (priceComparison.isBelowOffer) return "text-green-600"
    if (priceComparison.isAboveOffer) return "text-red-600"
    return "text-gray-600"
  }

  const getPriceComparisonText = () => {
    if (priceComparison.isBelowOffer) return t("counterOffer.lowerBy")
    if (priceComparison.isAboveOffer) return t("counterOffer.higherBy")
    return ""
  }

  const getPriceDifferenceText = () => {
    if (priceComparison.offerDiff <= 0) return ""
    // Format to 2 decimal places, removing trailing zeros if whole number
    const formatted = priceComparison.offerDiff.toFixed(2).replace(/\.?0+$/, "")
    return ` PKR ${formatted}`
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <MessageSquare className="mr-2 size-5" />
          {t("counterOffer.title")}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {t("counterOffer.subtitle")}
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Counter Price with Visual Comparison */}
        <div className="space-y-4">
          <Label className="text-base font-semibold">
            {t("counterOffer.counterPriceProposal")}
          </Label>

          {/* Price Comparison Cards */}
          <div className="grid grid-cols-1 gap-3 rounded-lg bg-gray-50 p-4 md:grid-cols-2">
            <div className="rounded-lg border border-blue-200 bg-blue-100 p-3 text-center">
              <Label className="text-xs font-medium uppercase tracking-wide text-blue-700">
                {t("counterOffer.sellersCurrentOffer")}
              </Label>
              <p className="mt-1 text-xl font-bold text-blue-800">
                PKR {offer.pricePerUnit}
              </p>
              <p className="text-xs text-blue-600">/{orderContext.unit}</p>
            </div>

            <div className="rounded-lg border border-yellow-200 bg-yellow-100 p-3 text-center">
              <Label className="text-xs font-medium uppercase tracking-wide text-yellow-700">
                {t("counterOffer.yourCounterOffer")}
              </Label>
              <p className="mt-1 text-xl font-bold text-yellow-800">
                PKR {counterPrice[0]}
              </p>
              <p className="text-xs text-yellow-600">/{orderContext.unit}</p>
            </div>
          </div>

          {/* Price Slider */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">
              {t("counterOffer.adjustPrice", {
                price: counterPrice[0],
                unit: orderContext.unit,
              })}
            </Label>
            <Slider
              className="w-full"
              max={priceRange.max}
              min={priceRange.min}
              step={priceRange.step}
              value={counterPrice}
              onValueChange={onPriceChange}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{t("counterOffer.minPkr", { min: priceRange.min })}</span>
              <span>{t("counterOffer.maxPkr", { max: priceRange.max })}</span>
            </div>
          </div>

          {/* Impact Analysis */}
          {priceComparison.offerDiff > 0 && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                <Label className="text-xs uppercase tracking-wide text-blue-700">
                  {t("counterOffer.vsSellersOffer")}
                </Label>
                <div className="mt-1">
                  <span
                    className={`text-sm font-bold ${getPriceComparisonColor()}`}
                  >
                    {getPriceComparisonText()}
                    {getPriceDifferenceText()}
                  </span>
                  <p className="mt-1 text-xs text-blue-600">
                    {t("counterOffer.totalDifference", {
                      amount: (
                        Math.round(
                          priceComparison.offerDiff *
                            orderContext.quantity *
                            100
                        ) / 100
                      ).toLocaleString(undefined, {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 2,
                      }),
                    })}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Total Cost Breakdown */}
          <div className="rounded-lg border border-green-200 bg-green-50 p-4">
            <Label className="text-xs uppercase tracking-wide text-green-700">
              {t("counterOffer.totalCostBreakdown")}
            </Label>
            <div className="mt-3 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-green-700">
                  {t("counterOffer.orderAmount")}
                </span>
                <span className="font-semibold text-green-800">
                  PKR{" "}
                  {(counterPrice[0] * orderContext.quantity).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-green-700">
                  {t("counterOffer.serviceFee")}
                </span>
                {hasFreeOrders ? (
                  <div className="flex items-center gap-2">
                    <span className="font-semibold line-through text-muted-foreground">
                      PKR {BUYER_SERVICE_FEE}
                    </span>
                    <span className="font-semibold text-green-800">PKR 0</span>
                  </div>
                ) : (
                  <span className="font-semibold text-green-800">
                    PKR {BUYER_SERVICE_FEE}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between border-t border-green-300 pt-3">
                <span className="text-base font-semibold text-green-900">
                  {t("counterOffer.subtotal")}
                </span>
                <span className="text-xl font-bold text-green-900">
                  PKR{" "}
                  {(
                    counterPrice[0] * orderContext.quantity +
                    serviceFee
                  ).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Fuel contribution removed */}

        {/* Counter Transport Option */}
        <div className="space-y-2">
          <Label>{t("counterOffer.counterTransportArrangement")}</Label>
          {orderContext.hasOwnVehicle ? (
            // Buyer originally said they provide transport - show as read-only
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 opacity-60">
              <div className="flex items-center space-x-2">
                <Switch disabled checked={false} id="counter-transport" />
                <Label className="text-sm" htmlFor="counter-transport">
                  {t("counterOffer.buyerProvidesTransport")}
                </Label>
              </div>
              <p className="mt-2 text-xs text-gray-600">
                {t("counterOffer.transportLockedMessage")}
              </p>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Switch
                checked={counterTransport}
                id="counter-transport"
                onCheckedChange={onTransportChange}
              />
              <Label className="text-sm" htmlFor="counter-transport">
                {t("counterOffer.requestSellerTransport")}
              </Label>
            </div>
          )}
        </div>

        {/* Submit Counter Offer */}
        <Button
          className="w-full bg-yellow-600 hover:bg-yellow-700"
          disabled={isSubmitting}
          onClick={onSubmit}
        >
          {isSubmitting
            ? t("counterOffer.sending")
            : t("counterOffer.sendButton")}
        </Button>
      </CardContent>
    </Card>
  )
}
