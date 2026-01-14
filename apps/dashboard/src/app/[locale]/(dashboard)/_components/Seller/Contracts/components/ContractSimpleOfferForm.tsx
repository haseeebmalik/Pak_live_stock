"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import { Switch } from "@package/ui/switch"
import { DollarSign, Truck } from "lucide-react"

import { ContractDetailsCard } from "./ContractDetailsCard"

type ContractContext = {
  id: string
  productType: string
  subtype?: string
  quantityText: string
  buyerName?: string
  timeSlotText?: string
  periodText?: string
  deliveryLocation?: string
  transportNeeded?: boolean
}

type PricePerUnitFieldProps = {
  unitLabel: string
  pricePerUnit: string
  onPriceChange: (value: string) => void
}

function PricePerUnitField({
  unitLabel,
  pricePerUnit,
  onPriceChange,
}: PricePerUnitFieldProps) {
  return (
    <div className="space-y-3">
      <Label className="text-base font-semibold" htmlFor="price">
        Price per {unitLabel}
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
          placeholder="PKR"
          step="0.01"
          type="number"
          value={pricePerUnit}
          onChange={(e) => onPriceChange(e.target.value)}
        />
      </div>
    </div>
  )
}

type TransportServiceToggleProps = {
  offersTransport: boolean
  onToggle: (value: boolean) => void
}

function TransportServiceToggle({
  offersTransport,
  onToggle,
}: TransportServiceToggleProps) {
  return (
    <div className="space-y-3">
      <Label className="text-base font-semibold">Transport Service</Label>
      <div className="flex items-center justify-between rounded-lg border p-4">
        <div className="flex items-center gap-3">
          <Truck className="size-5 text-muted-foreground" />
          <div>
            <p className="font-medium">Offer Transport Service</p>
            <p className="text-sm text-muted-foreground">
              Include delivery in your offer
            </p>
          </div>
        </div>
        <Switch checked={offersTransport} onCheckedChange={onToggle} />
      </div>
    </div>
  )
}

type ContractSimpleOfferFormProps = {
  contract: ContractContext
  unitLabel: string
  isSubmitting: boolean
  onSubmit: (data: { pricePerUnit: number; offersTransport: boolean }) => void
}

type OfferFormCardProps = {
  unitLabel: string
  pricePerUnit: string
  offersTransport: boolean
  isSubmitting: boolean
  onPriceChange: (value: string) => void
  onTransportToggle: (value: boolean) => void
  onSubmit: (e: React.FormEvent) => void
}

function OfferFormCard({
  unitLabel,
  pricePerUnit,
  offersTransport,
  isSubmitting,
  onPriceChange,
  onTransportToggle,
  onSubmit,
}: OfferFormCardProps) {
  const isSubmitDisabled =
    isSubmitting || !pricePerUnit || isNaN(parseFloat(pricePerUnit))

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="size-5" />
          Place Your Offer
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Enter your price and transport option
        </p>
      </CardHeader>
      <CardContent>
        <form className="space-y-6" onSubmit={onSubmit}>
          <PricePerUnitField
            pricePerUnit={pricePerUnit}
            unitLabel={unitLabel}
            onPriceChange={onPriceChange}
          />

          <TransportServiceToggle
            offersTransport={offersTransport}
            onToggle={onTransportToggle}
          />

          <Button
            className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-100"
            disabled={isSubmitDisabled}
            size="lg"
            type="submit"
          >
            {isSubmitting ? "Submitting Offer..." : "Submit Offer"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

export function ContractSimpleOfferForm({
  contract,
  unitLabel,
  isSubmitting,
  onSubmit,
}: ContractSimpleOfferFormProps) {
  const [pricePerUnit, setPricePerUnit] = useState<string>("")
  const [offersTransport, setOffersTransport] = useState<boolean>(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const price = parseFloat(pricePerUnit)
    if (isNaN(price) || price <= 0) return
    onSubmit({ pricePerUnit: price, offersTransport })
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <ContractDetailsCard
        contract={{
          id: contract.id,
          productType: contract.productType,
          subtype: contract.subtype,
          quantityText: contract.quantityText,
          buyerName: contract.buyerName,
          deliveryLocation: contract.deliveryLocation,
          deliveryFrequency: undefined,
          timeSlotText: contract.timeSlotText,
          periodText: contract.periodText,
          transportNeeded: contract.transportNeeded,
        }}
      />

      <OfferFormCard
        isSubmitting={isSubmitting}
        offersTransport={offersTransport}
        pricePerUnit={pricePerUnit}
        unitLabel={unitLabel}
        onPriceChange={setPricePerUnit}
        onSubmit={handleSubmit}
        onTransportToggle={setOffersTransport}
      />
    </div>
  )
}
