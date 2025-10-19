"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import { Switch } from "@package/ui/switch"
import { normalizeQuantityToProperUnits } from "@package/utils"
import { DollarSign, Truck } from "lucide-react"

import type { SellerNegotiationContext } from "@/lib/sellerStatusAndDateUtils/negotiationUtils"

import { OrderDetailsCard } from "./OrderDetailsCard"

type SimpleBidFormProps = {
  order: SellerNegotiationContext
  isSubmitting: boolean
  onSubmit: (bidData: {
    pricePerUnit: number
    offersTransport: boolean
  }) => void
}

type PriceInputSectionProps = {
  pricePerUnit: string
  setPricePerUnit: (value: string) => void
  unit: string
  quantity: number
  calculateTotal: () => number
  productType: "EGG" | "CHICKEN" | "MILK"
}

type TransportSectionProps = {
  offersTransport: boolean
  setOffersTransport: (value: boolean) => void
}

function PriceInputSection({
  pricePerUnit,
  setPricePerUnit,
  unit,
  quantity,
  calculateTotal,
  productType,
}: PriceInputSectionProps) {
  return (
    <div className="space-y-3">
      <Label className="text-base font-semibold" htmlFor="price">
        Price per {unit}
      </Label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          PKR
        </span>
        <Input
          required
          className="pl-12 text-lg font-medium"
          id="price"
          min="0"
          placeholder="0"
          step="0.01"
          type="number"
          value={pricePerUnit}
          onChange={(e) => setPricePerUnit(e.target.value)}
        />
      </div>

      {pricePerUnit && !isNaN(parseFloat(pricePerUnit)) && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-green-700">
              Total Bid Amount:
            </span>
            <span className="text-xl font-bold text-green-800">
              PKR {calculateTotal().toLocaleString()}
            </span>
          </div>
          <p className="mt-1 text-xs text-green-600">
            {(() => {
              const normalizedQuantity = normalizeQuantityToProperUnits(
                productType,
                { value: quantity, unit }
              )
              return `${normalizedQuantity.value} ${normalizedQuantity.unit} × PKR ${parseFloat(pricePerUnit).toLocaleString()}`
            })()}
          </p>
        </div>
      )}
    </div>
  )
}

function TransportSection({
  offersTransport,
  setOffersTransport,
}: TransportSectionProps) {
  return (
    <div className="space-y-3">
      <Label className="text-base font-semibold">Transport Service</Label>
      <div className="flex items-center justify-between rounded-lg border p-4">
        <div className="flex items-center gap-3">
          <Truck className="size-5 text-muted-foreground" />
          <div>
            <p className="font-medium">Offer Transport Service</p>
            <p className="text-sm text-muted-foreground">
              Include delivery in your bid
            </p>
          </div>
        </div>
        <Switch
          checked={offersTransport}
          onCheckedChange={setOffersTransport}
        />
      </div>

      {offersTransport && (
        <div className="rounded border border-blue-200 bg-blue-50 p-3">
          <p className="text-xs text-blue-700">
            ✅ Great! Offering transport makes your bid more attractive
          </p>
        </div>
      )}
    </div>
  )
}

export function SimpleBidForm({
  order,
  isSubmitting,
  onSubmit,
}: SimpleBidFormProps) {
  const [pricePerUnit, setPricePerUnit] = useState<string>("")
  const [offersTransport, setOffersTransport] = useState<boolean>(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const price = parseFloat(pricePerUnit)

    if (isNaN(price) || price <= 0) {
      alert("Please enter a valid price")
      return
    }

    onSubmit({
      pricePerUnit: price,
      offersTransport,
    })
  }

  const calculateTotal = () => {
    const price = parseFloat(pricePerUnit)
    if (isNaN(price)) return 0
    return price * order.quantity
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <OrderDetailsCard showTransportHint order={order} />

      {/* Bid Form */}
      <Card className="border-l-4 border-l-blue-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="size-5" />
            Place Your Bid
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Enter your competitive price and transport options
          </p>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <PriceInputSection
              calculateTotal={calculateTotal}
              pricePerUnit={pricePerUnit}
              productType={order.productType as "EGG" | "CHICKEN" | "MILK"}
              quantity={order.quantity}
              setPricePerUnit={setPricePerUnit}
              unit={order.unit}
            />

            <TransportSection
              offersTransport={offersTransport}
              setOffersTransport={setOffersTransport}
            />

            <Button
              className="w-full bg-gradient-to-r from-orange-500 via-orange-600 to-red-600 text-white shadow hover:from-orange-600 hover:via-orange-700 hover:to-red-700"
              size="lg"
              type="submit"
              disabled={
                isSubmitting || !pricePerUnit || isNaN(parseFloat(pricePerUnit))
              }
            >
              {isSubmitting ? "Submitting Bid..." : "Submit Bid"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
