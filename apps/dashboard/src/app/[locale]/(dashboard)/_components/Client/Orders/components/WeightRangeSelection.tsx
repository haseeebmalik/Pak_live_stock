"use client"

import { Label } from "@package/ui/label"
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

type WeightRangeSelectionProps = {
  weightRange: ChickenWeightRange | undefined
  onWeightRangeChange: (range: ChickenWeightRange | undefined) => void
  productType: "CHICKEN" | "EGG" | "MILK"
}

export function WeightRangeSelection({
  weightRange,
  onWeightRangeChange,
  productType,
}: WeightRangeSelectionProps) {
  // Only show weight range selection for chicken products
  if (productType !== "CHICKEN") {
    return null
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="weightRange">Weight Range (per chicken)</Label>
      <Select
        value={weightRange}
        onValueChange={(value) =>
          onWeightRangeChange(value as ChickenWeightRange)
        }
      >
        <SelectTrigger>
          <SelectValue placeholder="Select weight range per chicken" />
        </SelectTrigger>
        <SelectContent>
          {CHICKEN_WEIGHT_RANGES.map((range) => (
            <SelectItem key={range} value={range}>
              {CHICKEN_WEIGHT_RANGE_LABELS[range]} kg
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-sm text-muted-foreground">
        Choose the weight range per chicken piece you prefer (in kg)
      </p>
    </div>
  )
}
