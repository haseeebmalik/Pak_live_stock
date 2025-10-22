"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@package/ui/form"
import { Input } from "@package/ui/input"
import { getUnitFor } from "@package/utils"
import { Minus, Plus } from "lucide-react"

import type { $Enums } from "@package/db"
import type { EGG_SIZE_WEIGHTS } from "@package/utils"
import type { OrderInput } from "@package/validations"
import type { Control } from "react-hook-form"

type QuantitySelectionProps = {
  productType: $Enums.FarmType
  subtype: string
  size?: keyof typeof EGG_SIZE_WEIGHTS
  quantity: string
  minQuantity: string
  control: Control<OrderInput>
  onQuantityAdjust: (delta: number) => void
}

export function QuantitySelection({
  productType,
  quantity,
  minQuantity,
  control,
  onQuantityAdjust,
}: QuantitySelectionProps) {
  const unit = getUnitFor(productType)
  const quantityNum = parseInt(quantity, 10)
  const minQuantityNum = parseInt(minQuantity, 10)
  const isBelowMinimum = quantityNum < minQuantityNum

  return (
    <FormField
      control={control}
      name="quantity"
      render={({ field }) => (
        <FormItem data-field="quantity">
          <FormLabel>
            Quantity ({unit})
            <Badge className="ml-2" variant="secondary">
              Min: {minQuantity} {unit}
            </Badge>
          </FormLabel>
          <div className="flex items-center space-x-2">
            <Button
              disabled={quantityNum <= minQuantityNum}
              size="icon"
              variant="outline"
              onClick={() => onQuantityAdjust(-50)}
            >
              <Minus className="size-4" />
            </Button>
            <FormControl>
              <Input
                className={`text-center ${isBelowMinimum ? "border-red-500 focus:border-red-500 focus:ring-red-500" : ""}`}
                min={minQuantityNum}
                type="number"
                {...field}
                onChange={(e) => {
                  const numValue = parseInt(e.target.value)
                  if (isNaN(numValue)) {
                    field.onChange(minQuantity)
                  } else {
                    field.onChange(numValue.toString())
                  }
                }}
              />
            </FormControl>
            <Button
              size="icon"
              variant="outline"
              onClick={() => onQuantityAdjust(50)}
            >
              <Plus className="size-4" />
            </Button>
          </div>
          {isBelowMinimum && (
            <p className="text-sm font-medium text-red-600">
              Cannot accept below minimum quantity
            </p>
          )}
          <FormMessage />
          {/* <p className="text-sm text-muted-foreground">
            {formatProductDisplay(productType, subtype, size)}
            {productType === "EGG" &&
              size &&
              ` (${EGG_SIZE_WEIGHTS[size as keyof typeof EGG_SIZE_WEIGHTS]})`}{" "}
            - {quantity} {unit}
          </p> */}
        </FormItem>
      )}
    />
  )
}
