"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import {
  EGG_SIZE_WEIGHTS,
  formatProductDisplay,
  getUnitFor,
} from "@package/utils"
import { Minus, Plus } from "lucide-react"

import type { $Enums } from "@package/db"

type QuantitySelectionProps = {
  productType: $Enums.FarmType
  subtype: string
  size?: keyof typeof EGG_SIZE_WEIGHTS
  quantity: number
  minQuantity: number
  onQuantityChange: (quantity: number) => void
  onQuantityAdjust: (delta: number) => void
}

export function QuantitySelection({
  productType,
  subtype,
  size,
  quantity,
  minQuantity,
  onQuantityChange,
  onQuantityAdjust,
}: QuantitySelectionProps) {
  const unit = getUnitFor(productType)

  return (
    <div className="space-y-2">
      <Label htmlFor="quantity">
        Quantity ({unit})
        <Badge className="ml-2" variant="secondary">
          Min: {minQuantity} {unit}
        </Badge>
      </Label>
      <div className="flex items-center space-x-2">
        <Button
          disabled={quantity <= minQuantity}
          size="icon"
          variant="outline"
          onClick={() => onQuantityAdjust(-50)}
        >
          <Minus className="size-4" />
        </Button>
        <Input
          className="text-center"
          id="quantity"
          min={minQuantity}
          type="number"
          value={quantity}
          onChange={(e) =>
            onQuantityChange(parseInt(e.target.value) || minQuantity)
          }
        />
        <Button
          size="icon"
          variant="outline"
          onClick={() => onQuantityAdjust(50)}
        >
          <Plus className="size-4" />
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        {formatProductDisplay(productType, subtype, size)}
        {productType === "EGG" &&
          size &&
          ` (${EGG_SIZE_WEIGHTS[size as keyof typeof EGG_SIZE_WEIGHTS]})`}{" "}
        - {quantity} {unit}
      </p>
    </div>
  )
}
