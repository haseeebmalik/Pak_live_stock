/* eslint-disable @typescript-eslint/no-unnecessary-condition */
"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { Switch } from "@package/ui/switch"
import { MessageSquare } from "lucide-react"

import type {
  SellerNegotiationContext,
  SellerOfferData,
} from "@/lib/sellerStatusAndDateUtils/negotiationUtils"

import { calculateOfferProfitability } from "@/lib/sellerStatusAndDateUtils/negotiationUtils"

import { PriceComparisonOverview } from "./PriceComparisonOverview"
import { PriceImpactAnalysis } from "./PriceImpactAnalysis"
import { PriceSliderSection } from "./PriceSliderSection"
import { ProfitabilityAnalysisSection } from "./ProfitabilityAnalysisSection"
import { TotalImpactSummary } from "./TotalImpactSummary"

function TransportTip() {
  return (
    <div className="mt-3 rounded border border-blue-200 bg-blue-50 p-2">
      <p className="text-xs text-blue-700">
        💡 Offering transport can increase your offer&apos;s competitiveness
        since buyer needs transport service.
      </p>
    </div>
  )
}

function TransportOptionSection({
  offer,
  orderContext,
  counterTransport,
  onTransportChange,
}: {
  offer: SellerOfferData
  orderContext: SellerNegotiationContext
  counterTransport: boolean
  onTransportChange: (value: boolean) => void
}) {
  // If buyer provides transport, seller cannot offer transport
  if (orderContext.hasOwnVehicle) {
    return (
      <div className="space-y-3">
        <Label className="text-base font-semibold">Transport Arrangement</Label>

        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 opacity-60">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-sm font-medium">
                Offer Transport Service
              </Label>
              <p className="text-xs text-muted-foreground">
                Buyer will provide their own vehicle
              </p>
            </div>
            <Switch disabled checked={false} id="counter-transport" />
          </div>
        </div>
        <div className="rounded border border-amber-200 bg-amber-50 p-3">
          <p className="text-xs text-amber-700">
            ℹ️ This order requires the buyer to provide their own vehicle.
            Transport service cannot be offered.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <Label className="text-base font-semibold">Transport Arrangement</Label>

      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <Label className="text-sm font-medium">
              Offer Transport Service
            </Label>
            <p className="text-xs text-muted-foreground">
              Current buyer request:{" "}
              {offer.counterTransportOffer
                ? "Transport needed"
                : "No transport"}
            </p>
          </div>
          <Switch
            checked={counterTransport}
            id="counter-transport"
            onCheckedChange={onTransportChange}
          />
        </div>

        {counterTransport && !orderContext.hasOwnVehicle && <TransportTip />}
      </div>
    </div>
  )
}

type CounterOfferResponsePanelProps = {
  offer: SellerOfferData
  orderContext: SellerNegotiationContext
  counterPrice: number[]
  counterTransport: boolean
  isSubmitting: boolean
  onPriceChange: (value: number[]) => void
  onTransportChange: (value: boolean) => void
  onSubmit: () => void
}

export function CounterOfferResponsePanel({
  offer,
  orderContext,
  counterPrice,
  counterTransport,
  isSubmitting,
  onPriceChange,
  onTransportChange,
  onSubmit,
}: CounterOfferResponsePanelProps) {
  // Calculate price range for counter-offer (±20% from buyer&apos;s counter offer)
  const getPriceRange = () => {
    const buyerPrice = offer.counterPricePerUnit || offer.pricePerUnit
    return {
      min: Math.floor(buyerPrice * 0.8),
      max: Math.floor(buyerPrice * 1.2),
      step: orderContext.productType === "EGG" ? 1 : 5,
    }
  }

  const priceRange = getPriceRange()
  const currentPrice = counterPrice[0]
  const buyerCounterPrice = offer.counterPricePerUnit || 0
  const originalOfferPrice = offer.pricePerUnit

  // Calculate price comparisons
  const getPriceComparison = () => {
    const vsBuyerDiff = currentPrice - buyerCounterPrice
    const vsBuyerPercent = (vsBuyerDiff / buyerCounterPrice) * 100

    const vsOriginalDiff = currentPrice - originalOfferPrice
    const vsOriginalPercent = (vsOriginalDiff / originalOfferPrice) * 100

    return {
      vsBuyerDiff,
      vsBuyerPercent,
      vsOriginalDiff,
      vsOriginalPercent,
    }
  }

  const priceComparison = getPriceComparison()

  // Calculate profitability for current counter price
  const profitability = calculateOfferProfitability({
    pricePerUnit: currentPrice,
    quantity: orderContext.quantity,
    productType: orderContext.productType,
    offersTransport: counterTransport,
  })

  const getProfitabilityColor = () => {
    switch (profitability.profitabilityRating) {
      case "EXCELLENT":
        return "text-green-600 bg-green-50"
      case "GOOD":
        return "text-blue-600 bg-blue-50"
      case "FAIR":
        return "text-yellow-600 bg-yellow-50"
      case "POOR":
        return "text-red-600 bg-red-50"
      default:
        return "text-gray-600 bg-gray-50"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <MessageSquare className="mr-2 size-5" />
          Send Counter Response
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Respond to the buyer&apos;s counter offer with your own terms
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Price Comparison Overview */}
        <PriceComparisonOverview
          buyerCounterPrice={buyerCounterPrice}
          currentPrice={currentPrice}
          originalOfferPrice={originalOfferPrice}
          unit={orderContext.unit}
        />

        {/* Price Slider */}
        <PriceSliderSection
          counterPrice={counterPrice}
          currentPrice={currentPrice}
          getProfitabilityColor={getProfitabilityColor}
          priceRange={priceRange}
          profitabilityRating={profitability.profitabilityRating}
          unit={orderContext.unit}
          onPriceChange={onPriceChange}
        />

        {/* Price Impact Analysis */}
        <PriceImpactAnalysis
          vsBuyerDiff={priceComparison.vsBuyerDiff}
          vsBuyerPercent={priceComparison.vsBuyerPercent}
          vsOriginalDiff={priceComparison.vsOriginalDiff}
          vsOriginalPercent={priceComparison.vsOriginalPercent}
        />

        {/* Profitability Analysis */}
        <ProfitabilityAnalysisSection
          getProfitabilityColor={getProfitabilityColor}
          profitability={profitability}
        />

        {/* Transport Option */}
        <TransportOptionSection
          counterTransport={counterTransport}
          offer={offer}
          orderContext={orderContext}
          onTransportChange={onTransportChange}
        />

        {/* Total Impact Summary */}
        <TotalImpactSummary
          buyerCounterPrice={buyerCounterPrice}
          currentPrice={currentPrice}
          quantity={orderContext.quantity}
        />

        {/* Submit Button */}
        <Button
          className="w-full bg-gradient-to-r from-orange-500 via-orange-600 to-red-600 text-white shadow hover:from-orange-600 hover:via-orange-700 hover:to-red-700"
          disabled={isSubmitting}
          onClick={onSubmit}
        >
          {isSubmitting
            ? "Sending Counter Response..."
            : "Send Counter Response"}
        </Button>
      </CardContent>
    </Card>
  )
}
