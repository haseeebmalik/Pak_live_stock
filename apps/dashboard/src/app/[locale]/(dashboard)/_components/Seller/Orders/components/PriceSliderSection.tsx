import { Badge } from "@package/ui/badge"
import { Label } from "@package/ui/label"
import { Slider } from "@package/ui/slider"

import { formatCurrency } from "@/lib/sellerStatusAndDateUtils/dateUtils"

type PriceSliderSectionProps = {
  currentPrice: number
  unit: string
  priceRange: {
    min: number
    max: number
    step: number
  }
  counterPrice: number[]
  onPriceChange: (value: number[]) => void
  getProfitabilityColor: () => string
  profitabilityRating: string
}

export function PriceSliderSection({
  currentPrice,
  unit,
  priceRange,
  counterPrice,
  onPriceChange,
  getProfitabilityColor,
  profitabilityRating,
}: PriceSliderSectionProps) {
  return (
    <div className="space-y-4">
      <Label className="text-base font-semibold">
        Adjust Your Counter Price
      </Label>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm">
            Price per {unit}: {formatCurrency(currentPrice)}
          </Label>
          <Badge className={getProfitabilityColor()}>
            {profitabilityRating}
          </Badge>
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
          <span>Min: {formatCurrency(priceRange.min)}</span>
          <span>Max: {formatCurrency(priceRange.max)}</span>
        </div>
      </div>
    </div>
  )
}
