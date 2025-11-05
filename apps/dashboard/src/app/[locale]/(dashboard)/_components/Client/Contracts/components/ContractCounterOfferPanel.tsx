"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { Slider } from "@package/ui/slider"
import { Switch } from "@package/ui/switch"
import { MessageSquare } from "lucide-react"

import type { ContractBid as MockContractBid } from "@/lib/mock/contracts"

// Fuel/date negotiation removed from schema – UI simplified

type ContractBid = MockContractBid

type ContractCounterOfferPanelProps = {
  bid: ContractBid

  counterPrice: number[]
  counterTransport: boolean
  isSubmitting: boolean
  onPriceChange: (value: number[]) => void
  onTransportChange: (value: boolean) => void
  onSubmit: () => void
  unitLabel?: string
}

export function ContractCounterOfferPanel({
  bid,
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
      min: Math.floor(bid.pricePerUnit * 0.8),
      max: Math.floor(bid.pricePerUnit * 1.2),
      step: 5,
    }
  }

  const priceRange = getPriceRange()

  const getPriceComparison = (price: number) => {
    const isBelowBid = price < bid.pricePerUnit
    const isAboveBid = price > bid.pricePerUnit
    // Round to 2 decimal places to avoid floating point precision errors
    const rawDiff = Math.abs(price - bid.pricePerUnit)
    const bidDiff = Math.round(rawDiff * 100) / 100

    return {
      isBelowMarket: false,
      isAboveMarket: false,
      isBelowBid,
      isAboveBid,
      marketDiff: 0,
      bidDiff,
      marketPercentage: "0.0",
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
          Propose different terms for this bid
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
                PKR {bid.pricePerUnit}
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
                    ? ` PKR ${priceComparison.bidDiff.toFixed(2).replace(/\.?0+$/, "")}`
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
                {bid.offersTransport ? "Seller provides" : "Buyer arranges"})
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
