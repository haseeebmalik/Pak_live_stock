"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { CheckCircle, Clock, XCircle } from "lucide-react"

import {
  formatCurrency,
  formatDateTimeConsistent,
} from "@/lib/sellerStatusAndDateUtils/dateUtils"

type ContractContext = {
  id: string
  productType: string
  subtype?: string
  quantityText: string
  unitLabel: string
  periodText?: string
  timeSlotText?: string
  buyerName?: string
  transportNeeded?: boolean
}

type ContractCounterResponseProps = {
  contract: ContractContext
  offer: {
    pricePerUnit: number
    counterPricePerUnit: number
    offersTransport: boolean
    counterTransportOffer?: boolean
    expiresAt?: string
  }
  isSubmitting: boolean
  onResponse: (action: "ACCEPT" | "REJECT") => void
}

export function ContractCounterResponse({
  contract,
  offer,
  isSubmitting,
  onResponse,
}: ContractCounterResponseProps) {
  const priceDifference = offer.counterPricePerUnit - offer.pricePerUnit
  const pricePercentageChange = (priceDifference / offer.pricePerUnit) * 100

  const quantityMatch = (contract.quantityText || "").match(/\d+[\d,]*/)
  const quantity = quantityMatch
    ? parseInt(quantityMatch[0].replace(/,/g, ""), 10)
    : undefined
  const totalImpact = quantity
    ? Math.abs(priceDifference) * quantity
    : undefined
  const counterTotalAmount = quantity
    ? offer.counterPricePerUnit * quantity
    : undefined

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Left column mirrors order counter-offer summary */}
      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              Buyer&apos;s Counter Offer
              <Badge className="bg-blue-100 text-blue-800">New</Badge>
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              The buyer has responded with a counter offer
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Delivery / Time Slot + Period */}
            <div className="rounded-xl border bg-blue-50 p-4">
              <div className="flex items-center gap-2 text-blue-800">
                <Clock className="size-4" />
                <span className="font-medium">Delivery</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge className="bg-white text-blue-800" variant="outline">
                  {contract.timeSlotText || "Flexible"}
                </Badge>
                {contract.periodText && (
                  <Badge className="bg-white text-blue-800" variant="outline">
                    {contract.periodText}
                  </Badge>
                )}
              </div>
            </div>

            {/* Quantity (per order) */}
            <div className="rounded-xl border p-4">
              <p className="text-sm font-medium text-slate-700">
                Quantity (per order)
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {quantity ? quantity.toLocaleString() : "-"}{" "}
                {contract.unitLabel}
              </p>
            </div>

            {/* Your Offer vs Counter Offer */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-md bg-gray-50 p-3">
                <p className="text-xs text-muted-foreground">Your Offer</p>
                <p className="text-2xl font-extrabold tracking-tight">
                  {formatCurrency(offer.pricePerUnit)}
                </p>
                <p className="text-xs text-muted-foreground">
                  per {contract.unitLabel}
                </p>
              </div>
              <div className="flex items-center justify-center">
                <span className="text-lg text-muted-foreground">→</span>
              </div>
              <div className="rounded-md border border-blue-200 bg-blue-50 p-3">
                <p className="text-xs text-blue-700">Counter Offer</p>
                <p className="text-2xl font-extrabold tracking-tight text-blue-900">
                  {formatCurrency(offer.counterPricePerUnit)}
                </p>
                <p className="text-xs text-blue-700">
                  per {contract.unitLabel}
                </p>
              </div>
            </div>

            {/* Change and Total impact */}
            <div className="rounded-md bg-gray-50 p-3 text-sm">
              <div className="flex items-center justify-between">
                <span>Change</span>
                <Badge
                  className={
                    priceDifference <= 0
                      ? "bg-red-100 text-red-800"
                      : "bg-green-100 text-green-800"
                  }
                >
                  {priceDifference > 0 ? "+" : "-"}
                  {formatCurrency(Math.abs(priceDifference))} (
                  {pricePercentageChange > 0 ? "+" : ""}
                  {Math.abs(pricePercentageChange).toFixed(1)}%)
                </Badge>
              </div>
              {typeof totalImpact === "number" && (
                <div className="mt-2">
                  <p className="text-xs text-muted-foreground">Total impact</p>
                  <p className="text-base font-semibold">
                    {formatCurrency(totalImpact)}
                  </p>
                </div>
              )}
            </div>

            {/* Transport badges */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Transport</p>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge
                  className="border-gray-300 bg-white text-gray-800"
                  variant="outline"
                >
                  Your offer:{" "}
                  {offer.offersTransport ? "Included" : "Not included"}
                </Badge>
                <Badge
                  className={
                    offer.counterTransportOffer
                      ? "bg-blue-100 text-blue-800"
                      : "bg-gray-100 text-gray-800"
                  }
                >
                  Buyer request:{" "}
                  {offer.counterTransportOffer ? "Requested" : "Not needed"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right column mirrors response card in orders */}
      <div>
        <Card>
          <CardHeader>
            <CardTitle>Your Response</CardTitle>
            <p className="text-sm text-muted-foreground">
              Accept or reject the buyer&apos;s counter offer
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="rounded-lg border bg-blue-50 p-4">
              <p className="text-sm font-medium text-blue-800">If you accept</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">
                  Price per {contract.unitLabel}:
                </span>
                <span className="text-right font-semibold">
                  {formatCurrency(offer.counterPricePerUnit)}
                </span>
                <span className="text-muted-foreground">
                  Order Value (per order):
                </span>
                <span className="text-right font-semibold">
                  {typeof counterTotalAmount === "number"
                    ? formatCurrency(counterTotalAmount)
                    : "-"}
                </span>
                <span className="text-muted-foreground">Transport:</span>
                <span className="text-right font-semibold">
                  {offer.counterTransportOffer
                    ? "Seller delivers"
                    : "Buyer arranges"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <Button
                className="w-full bg-green-600 hover:bg-green-700"
                disabled={isSubmitting}
                onClick={() => onResponse("ACCEPT")}
              >
                <CheckCircle className="mr-2 size-4" /> Accept Counter Offer
              </Button>
              <Button
                className="w-full"
                disabled={isSubmitting}
                variant="destructive"
                onClick={() => onResponse("REJECT")}
              >
                <XCircle className="mr-2 size-4" /> Reject Counter Offer
              </Button>
            </div>

            <ul className="list-disc space-y-1 pl-5 text-xs text-muted-foreground">
              <li>
                Accepting will confirm the contract at the counter offer price
              </li>
              <li>Rejecting will end the negotiation for this contract</li>
              {offer.expiresAt && (
                <li>
                  Counter offer expires:{" "}
                  {formatDateTimeConsistent(offer.expiresAt)}
                </li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
