"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Input } from "@package/ui/input"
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
  EGG_CATEGORIES,
  EGG_SIZE_WEIGHTS,
  EGG_SIZES,
  type EggCategory,
  type EggSize,
  FARM_PRODUCT_TYPES,
  formatProductDisplay,
  getEggSubtypesFor,
  getSubtypesFor,
  getUnitFor,
} from "@package/utils"
import { Minus, Plus } from "lucide-react"

import type { $Enums } from "@package/db"

type ProductQuantitySectionProps = {
  productType: $Enums.FarmType
  setProductType: (type: $Enums.FarmType) => void
  subtype: string
  setSubtype: (subtype: string) => void
  eggSize: EggSize | undefined
  setEggSize: (size: EggSize | undefined) => void
  weightRange: ChickenWeightRange | undefined
  setWeightRange: (range: ChickenWeightRange | undefined) => void
  quantityValue: number
  setQuantityValue: (value: number) => void
  minQuantity: number
  eggCategory?: EggCategory
  setEggCategory?: (value: EggCategory | undefined) => void
}

export function ProductQuantitySection({
  productType,
  setProductType,
  subtype,
  setSubtype,
  eggSize,
  setEggSize,
  weightRange,
  setWeightRange,
  quantityValue,
  setQuantityValue,
  minQuantity,
  eggCategory,
  setEggCategory,
}: ProductQuantitySectionProps) {
  const unit = getUnitFor(productType)
  const availableSubtypes =
    productType === "EGG" && eggCategory
      ? (getEggSubtypesFor(eggCategory as EggCategory) as readonly string[])
      : getSubtypesFor(productType)

  const adjustQuantity = (delta: number) => {
    const next = Math.max(minQuantity, quantityValue + delta)
    setQuantityValue(next)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Product & Quantity</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <div>Product Type</div>
            <Select
              value={productType}
              onValueChange={(v) => {
                const val = v as $Enums.FarmType
                setProductType(val)
                const subs = getSubtypesFor(val)
                if (val === "EGG") {
                  const cat = "TABLE_EGGS" as EggCategory
                  setEggCategory?.(cat)
                  const eggSubs = getEggSubtypesFor(cat)
                  setSubtype(eggSubs[0])
                  setEggSize("MEDIUM")
                } else {
                  setEggCategory?.(undefined)
                  setSubtype(subs[0])
                  setEggSize(undefined)
                }
                setQuantityValue(minQuantity)
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FARM_PRODUCT_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {productType === "EGG" && setEggCategory && (
            <div className="space-y-2">
              <div>Egg Category</div>
              <Select
                value={eggCategory as string | undefined}
                onValueChange={(v) => {
                  const cat = v as EggCategory
                  setEggCategory(cat)
                  const subs = getEggSubtypesFor(cat)
                  setSubtype(subs[0])
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EGG_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat === "TABLE_EGGS" ? "Table Eggs" : "Hatching Eggs"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <div>Subtype</div>
            <Select value={subtype} onValueChange={(v) => setSubtype(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableSubtypes.map((st) => (
                  <SelectItem key={st} value={st}>
                    {st}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {productType === "EGG" && (
            <div className="space-y-2">
              <div>Size</div>
              <Select
                value={eggSize}
                onValueChange={(v) => setEggSize(v as EggSize)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select size" />
                </SelectTrigger>
                <SelectContent>
                  {EGG_SIZES.map((size) => (
                    <SelectItem key={size} value={size}>
                      {size} ({EGG_SIZE_WEIGHTS[size]})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {productType === "CHICKEN" && (
            <div className="space-y-2">
              <div>Weight Range (per piece)</div>
              <Select
                value={weightRange}
                onValueChange={(v) => setWeightRange(v as ChickenWeightRange)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select weight range" />
                </SelectTrigger>
                <SelectContent>
                  {CHICKEN_WEIGHT_RANGES.map((range) => (
                    <SelectItem key={range} value={range}>
                      {CHICKEN_WEIGHT_RANGE_LABELS[range]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div>
            Quantity ({unit})
            <Badge className="ml-2" variant="secondary">
              Min: {minQuantity} {unit}
            </Badge>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              disabled={quantityValue <= minQuantity}
              size="icon"
              variant="outline"
              onClick={() => adjustQuantity(-50)}
            >
              <Minus className="size-4" />
            </Button>
            <Input
              className="text-center"
              min={minQuantity}
              type="number"
              value={quantityValue}
              onChange={(e) =>
                setQuantityValue(parseInt(e.target.value) || minQuantity)
              }
            />
            <Button
              size="icon"
              variant="outline"
              onClick={() => adjustQuantity(50)}
            >
              <Plus className="size-4" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            {formatProductDisplay(productType, subtype, eggSize)}
            {productType === "EGG" &&
              eggSize &&
              ` (${EGG_SIZE_WEIGHTS[eggSize]})`}{" "}
            - {quantityValue} {unit}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
