/* eslint-disable import/order, sort-imports */
"use client"

import { useTranslation } from "react-i18next"

import { Badge } from "@package/ui/badge"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@package/ui/form"
import { Input } from "@package/ui/input"
import { getUnitFor } from "@package/utils"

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
}

export function QuantitySelection({
  productType,
  quantity,
  minQuantity,
  control,
}: QuantitySelectionProps) {
  const { t } = useTranslation("orderCreate")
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
            {t("quantitySelection.quantity", { unit })}
            <Badge className="ml-2" variant="secondary">
              {t("quantitySelection.minBadge", { min: minQuantity, unit })}
            </Badge>
          </FormLabel>
          <FormControl>
            <Input
              className={`text-center ${isBelowMinimum ? "border-red-500 focus:border-red-500 focus:ring-red-500" : ""}`}
              min={minQuantityNum}
              type="number"
              {...field}
              value={field.value || ""}
              onBlur={(e) => {
                // On blur, ensure we have a valid value
                const numValue = parseInt(e.target.value, 10)
                if (isNaN(numValue) || numValue < minQuantityNum) {
                  field.onChange(minQuantity)
                }
                field.onBlur()
              }}
              onChange={(e) => {
                const inputValue = e.target.value
                // Allow empty input for better UX while typing
                if (inputValue === "" || inputValue === "-") {
                  field.onChange("")
                  return
                }
                const numValue = parseInt(inputValue, 10)
                if (isNaN(numValue)) {
                  // If invalid, keep the raw input temporarily to allow editing
                  field.onChange(inputValue)
                } else {
                  field.onChange(numValue.toString())
                }
              }}
            />
          </FormControl>
          {isBelowMinimum && (
            <p className="text-sm font-medium text-red-600">
              {t("quantitySelection.belowMinimum")}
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
