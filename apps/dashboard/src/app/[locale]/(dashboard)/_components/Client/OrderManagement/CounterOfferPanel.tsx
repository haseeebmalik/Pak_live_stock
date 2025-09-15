"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { Slider } from "@package/ui/slider"
import { Switch } from "@package/ui/switch"
import { MessageSquare } from "lucide-react"

import type { $Enums } from "@package/db"

type BidStatus = $Enums.BidStatus

type Bid = {
  id: string
  orderId: string
  farmName: string
  farmRating: number
  pricePerUnit: number
  totalAmount: number
  proposedDeliveryDate: string
  offersTransport: boolean
  fuelContributionRequest: number
  status: BidStatus
  bidAttemptNumber: number
  expiresAt: string
  createdAt: string
}

type OrderContext = {
  id: string
  productType: $Enums.FarmType
  subtype: string
  quantity: number
  unit: string
}

type CounterOfferPanelProps = {
  bid: Bid
  orderContext: OrderContext
  currentMarketRate: number
  counterPrice: number[]
  counterFuel: number[]
  counterTransport: boolean
  isSubmitting: boolean
  onPriceChange: (value: number[]) => void
  onFuelChange: (value: number[]) => void
  onTransportChange: (value: boolean) => void
  onSubmit: () => void
}

export function CounterOfferPanel({
  bid,
  orderContext,
  currentMarketRate,
  counterPrice,
  counterFuel,
  counterTransport,
  isSubmitting,
  onPriceChange,
  onFuelChange,
  onTransportChange,
  onSubmit,
}: CounterOfferPanelProps) {
  // Get price range for counter-offer
  const getPriceRange = () => {
    return {
      min: Math.floor(bid.pricePerUnit * 0.8),
      max: Math.floor(bid.pricePerUnit * 1.2),
      step: 5,
    }
  }

  const priceRange = getPriceRange()

  const getPriceComparison = (price: number) => {
    const isBelowMarket = price < currentMarketRate
    const isAboveMarket = price > currentMarketRate
    const isBelowBid = price < bid.pricePerUnit
    const isAboveBid = price > bid.pricePerUnit

    return {
      isBelowMarket,
      isAboveMarket,
      isBelowBid,
      isAboveBid,
      marketDiff: Math.abs(price - currentMarketRate),
      bidDiff: Math.abs(price - bid.pricePerUnit),
      marketPercentage: Math.abs(
        ((price - currentMarketRate) / currentMarketRate) * 100
      ).toFixed(1),
      bidPercentage: Math.abs(
        ((price - bid.pricePerUnit) / bid.pricePerUnit) * 100
      ).toFixed(1),
    }
  }

  const priceComparison = getPriceComparison(counterPrice[0])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <MessageSquare className="mr-2 size-5" />
          Send Counter Offer
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Propose different terms for this bid (pure data - no text messages)
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Counter Price with Visual Comparison */}
        <div className="space-y-4">
          <Label className="text-base font-semibold">
            Counter Price Proposal
          </Label>

          {/* Price Comparison Cards */}
          <div className="grid grid-cols-1 gap-3 rounded-lg bg-gray-50 p-4 md:grid-cols-3">
            <div className="rounded-lg border border-blue-200 bg-blue-100 p-3 text-center">
              <Label className="text-xs font-medium uppercase tracking-wide text-blue-700">
                Seller&apos;s Current Offer
              </Label>
              <p className="mt-1 text-xl font-bold text-blue-800">
                PKR {bid.pricePerUnit}
              </p>
              <p className="text-xs text-blue-600">per {orderContext.unit}</p>
            </div>

            <div className="rounded-lg border border-green-200 bg-green-100 p-3 text-center">
              <Label className="text-xs font-medium uppercase tracking-wide text-green-700">
                Market Price
              </Label>
              <p className="mt-1 text-xl font-bold text-green-800">
                PKR {currentMarketRate}
              </p>
              <p className="text-xs text-green-600">per {orderContext.unit}</p>
            </div>

            <div className="rounded-lg border border-yellow-200 bg-yellow-100 p-3 text-center">
              <Label className="text-xs font-medium uppercase tracking-wide text-yellow-700">
                Your Counter Offer
              </Label>
              <p className="mt-1 text-xl font-bold text-yellow-800">
                PKR {counterPrice[0]}
              </p>
              <p className="text-xs text-yellow-600">per {orderContext.unit}</p>
            </div>
          </div>

          {/* Price Slider */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">
              Adjust Your Counter Price: PKR {counterPrice[0]}/
              {orderContext.unit}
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
              <span>Min: {priceRange.min} PKR</span>
              <span className="font-medium text-green-600">
                Market: {currentMarketRate} PKR
              </span>
              <span>Max: {priceRange.max} PKR</span>
            </div>
          </div>

          {/* Impact Analysis */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
              <Label className="text-xs uppercase tracking-wide text-blue-700">
                vs Seller&apos;s Offer
              </Label>
              <div className="mt-1">
                <span
                  className={`text-sm font-bold ${(() => {
                    if (priceComparison.isBelowBid) return "text-green-600"
                    if (priceComparison.isAboveBid) return "text-red-600"
                    return "text-gray-600"
                  })()}`}
                >
                  {(() => {
                    if (priceComparison.isBelowBid) return "↓ Lower by"
                    if (priceComparison.isAboveBid) return "↑ Higher by"
                    return "= Same as"
                  })()}{" "}
                  {priceComparison.bidDiff > 0
                    ? ` PKR ${priceComparison.bidDiff}`
                    : ""}
                </span>
                <p className="mt-1 text-xs text-blue-600">
                  Total difference: PKR{" "}
                  {(
                    priceComparison.bidDiff * orderContext.quantity
                  ).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-green-200 bg-green-50 p-3">
              <Label className="text-xs uppercase tracking-wide text-green-700">
                vs Market Price
              </Label>
              <div className="mt-1">
                <span
                  className={`text-sm font-bold ${(() => {
                    if (priceComparison.isBelowMarket) return "text-green-600"
                    if (priceComparison.isAboveMarket) return "text-red-600"
                    return "text-gray-600"
                  })()}`}
                >
                  {(() => {
                    if (priceComparison.isBelowMarket) return "↓ Below Market"
                    if (priceComparison.isAboveMarket) return "↑ Above Market"
                    return "= At Market"
                  })()}{" "}
                  {priceComparison.marketDiff > 0
                    ? ` by PKR ${priceComparison.marketDiff}`
                    : ""}
                </span>
                <p className="mt-1 text-xs text-green-600">
                  {priceComparison.isBelowMarket ? "Save" : "Pay"}: PKR{" "}
                  {(
                    priceComparison.marketDiff * orderContext.quantity
                  ).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Counter Fuel Contribution */}
        <div className="space-y-2">
          <Label>
            Counter Fuel Contribution: {counterFuel[0]}%
            <span className="ml-2 text-sm text-muted-foreground">
              (Current: {bid.fuelContributionRequest}%)
            </span>
          </Label>
          <Slider
            className="w-full"
            max={100}
            min={0}
            step={5}
            value={counterFuel}
            onValueChange={onFuelChange}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Counter Transport Option */}
        <div className="space-y-2">
          <Label>Counter Transport Arrangement</Label>
          <div className="flex items-center space-x-2">
            <Switch
              checked={counterTransport}
              id="counter-transport"
              onCheckedChange={onTransportChange}
            />
            <Label className="text-sm" htmlFor="counter-transport">
              Request seller to provide transport
              <span className="ml-2 text-xs text-muted-foreground">
                (Current:{" "}
                {bid.offersTransport ? "Seller provides" : "Buyer arranges"})
              </span>
            </Label>
          </div>
        </div>

        {/* Submit Counter Offer */}
        <Button
          className="w-full bg-yellow-600 hover:bg-yellow-700"
          disabled={isSubmitting}
          onClick={onSubmit}
        >
          {isSubmitting ? "Sending..." : "Send Counter Offer"}
        </Button>
      </CardContent>
    </Card>
  )
}
