"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { Slider } from "@package/ui/slider"
import { Switch } from "@package/ui/switch"
import { MessageSquare } from "lucide-react"

import type { ContractOffer as MockContractOffer } from "@/lib/mock/contracts"

// Fuel/date negotiation removed from schema – UI simplified

type ContractOffer = MockContractOffer

type ContractCounterOfferPanelProps = {
  offer: ContractOffer

  counterPrice: number[]
  counterTransport: boolean
  isSubmitting: boolean
  onPriceChange: (value: number[]) => void
  onTransportChange: (value: boolean) => void
  onSubmit: () => void
  unitLabel?: string
}

export function ContractCounterOfferPanel({
  offer,
  counterPrice,
  counterTransport,
  isSubmitting,
  onPriceChange,
  onTransportChange,
  onSubmit,
  unitLabel = "unit",
}: ContractCounterOfferPanelProps) {
  const getPriceRange = () => {
    return {
      min: Math.floor(offer.pricePerUnit * 0.8),
      max: Math.floor(offer.pricePerUnit * 1.2),
      step: 5,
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <MessageSquare className="mr-2 size-5" />
          Send Counter Offer
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Propose different terms for this offer
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="text-base font-semibold">Counter Price Proposal</div>

          <div className="grid grid-cols-1 gap-3 rounded-lg bg-gray-50 p-4 md:grid-cols-2">
            <div className="rounded-lg border border-blue-200 bg-blue-100 p-3 text-center">
              <div className="text-xs font-medium uppercase tracking-wide text-blue-700">
                Seller&apos;s Current Offer
              </div>
              <p className="mt-1 text-xl font-bold text-blue-800">
                PKR {offer.pricePerUnit}
              </p>
              <p className="text-xs text-blue-600">/{unitLabel}</p>
            </div>

            <div className="rounded-lg border border-yellow-200 bg-yellow-100 p-3 text-center">
              <div className="text-xs font-medium uppercase tracking-wide text-yellow-700">
                Your Counter Offer
              </div>
              <p className="mt-1 text-xl font-bold text-yellow-800">
                PKR {counterPrice[0]}
              </p>
              <p className="text-xs text-yellow-600">/{unitLabel}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-sm font-medium">
              Adjust Your Counter Price: PKR {counterPrice[0]}
            </div>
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
              <span>Max: {priceRange.max} PKR</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
              <div className="text-xs uppercase tracking-wide text-blue-700">
                vs Seller&apos;s Offer
              </div>
              <div className="mt-1">
                <span
                  className={`text-sm font-bold ${(() => {
                    if (priceComparison.isBelowOffer) return "text-green-600"
                    if (priceComparison.isAboveOffer) return "text-red-600"
                    return "text-gray-600"
                  })()}`}
                >
                  {(() => {
                    if (priceComparison.isBelowOffer) return "↓ Lower by"
                    if (priceComparison.isAboveOffer) return "↑ Higher by"
                    return "= Same as"
                  })()}{" "}
                  {priceComparison.offerDiff > 0
                    ? ` PKR ${priceComparison.offerDiff.toFixed(2).replace(/\.?0+$/, "")}`
                    : ""}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Fuel contribution removed */}

        <div className="space-y-2">
          <div>Counter Transport Arrangement</div>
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
                {offer.offersTransport ? "Seller provides" : "Buyer arranges"})
              </span>
            </Label>
          </div>
        </div>

        {/* Date counters removed */}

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
