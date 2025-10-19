"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  type ChickenWeightRange,
  type EggSize,
  formatProductDisplay,
  getUnitFor,
} from "@package/utils"
import { CalendarDays, Save } from "lucide-react"

import type { $Enums } from "@package/db"

import { formatDate } from "@/lib/buyerStatusAndDateUtils"

type ContractSummaryProps = {
  productType: $Enums.FarmType
  subtype: string
  eggSize: EggSize | undefined
  weightRange: ChickenWeightRange | undefined
  quantityValue: number
  frequency: $Enums.DeliveryFrequency
  startDate: Date | undefined
  endDate: Date | undefined
  hasOwnVehicle: string
  latitude: number | undefined
  longitude: number | undefined
  onSave: () => void
  onCancel: () => void
}

export function ContractSummary({
  productType,
  subtype,
  eggSize,
  weightRange,
  quantityValue,
  frequency,
  startDate,
  endDate,
  hasOwnVehicle,
  latitude,
  longitude,
  onSave,
  onCancel,
}: ContractSummaryProps) {
  const unit = getUnitFor(productType)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <div>
            <span className="font-medium">Product:</span>{" "}
            {formatProductDisplay(productType, subtype, eggSize)}
            {productType === "CHICKEN" && weightRange && ` (${weightRange} kg)`}
          </div>
          <div>
            <span className="font-medium">Quantity (per order):</span>{" "}
            {quantityValue} {unit}
          </div>
          <div>
            <span className="font-medium">Frequency:</span> {frequency}
          </div>
          <div>
            <span className="font-medium">Start Date:</span>{" "}
            {startDate ? formatDate(startDate) : "Not selected"}
          </div>
          <div>
            <span className="font-medium">End Date:</span>{" "}
            {endDate ? formatDate(endDate) : "Not selected"}
          </div>
          <div>
            <span className="font-medium">Transport:</span>{" "}
            {hasOwnVehicle === "yes" ? "Own Vehicle" : "Need Transport"}
          </div>
          <div>
            <span className="font-medium">Location:</span>{" "}
            {latitude && longitude
              ? `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
              : "Not set"}
          </div>
          <p className="pt-2 text-xs text-muted-foreground">
            * Price will be negotiated through seller bids; no price is fixed at
            this stage.
          </p>
          <div className="pt-2">
            <Button
              className="w-full bg-orange-600 hover:bg-orange-700"
              onClick={onSave}
            >
              <Save className="mr-2 size-4" /> Save (dummy)
            </Button>
            <Button
              className="mt-2 w-full bg-gradient-to-br from-orange-600 via-orange-700 to-red-700 hover:from-orange-700 hover:via-red-700 hover:to-red-800"
              onClick={onCancel}
            >
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>
            <CalendarDays className="mr-2 inline-block size-5" /> Info
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Contracts auto-generate orders ahead of delivery. Orders auto-confirm
          24 hours before delivery.
        </CardContent>
      </Card>
    </div>
  )
}
