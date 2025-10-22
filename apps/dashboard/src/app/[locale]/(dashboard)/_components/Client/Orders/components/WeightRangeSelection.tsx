"use client"

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@package/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import {
  CHICKEN_WEIGHT_RANGE_LABELS,
  CHICKEN_WEIGHT_RANGES,
  type ChickenWeightRange,
} from "@package/utils"

import type { OrderInput } from "@package/validations"
import type { Control } from "react-hook-form"

type WeightRangeSelectionProps = {
  weightRange: ChickenWeightRange | undefined
  control: Control<OrderInput>
  onWeightRangeChange: (range: ChickenWeightRange | undefined) => void
  productType: "CHICKEN" | "EGG" | "MILK"
}

export function WeightRangeSelection({
  control,
  onWeightRangeChange,
  productType,
}: WeightRangeSelectionProps) {
  // Only show weight range selection for chicken products
  if (productType !== "CHICKEN") {
    return null
  }

  return (
    <FormField
      control={control}
      name="weightRangeInKgPerUnit"
      render={({ field }) => (
        <FormItem data-field="weightRangeInKgPerUnit">
          <FormLabel>Weight Range (per chicken)</FormLabel>
          <Select
            value={field.value}
            onValueChange={(value) => {
              field.onChange(value)
              onWeightRangeChange(value as ChickenWeightRange)
            }}
          >
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder="Select weight range per chicken" />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {CHICKEN_WEIGHT_RANGES.map((range) => (
                <SelectItem key={range} value={range}>
                  {CHICKEN_WEIGHT_RANGE_LABELS[range]} kg
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
