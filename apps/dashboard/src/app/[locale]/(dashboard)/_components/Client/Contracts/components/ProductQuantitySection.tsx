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
  EGG_SIZE_WEIGHTS,
  EGG_SIZES,
  type EggSize,
  FARM_PRODUCT_TYPES,
  formatProductDisplay,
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
  quantityValue: number
  setQuantityValue: (value: number) => void
  minQuantity: number
}

export function ProductQuantitySection({
  productType,
  setProductType,
  subtype,
  setSubtype,
  eggSize,
  setEggSize,
  quantityValue,
  setQuantityValue,
  minQuantity,
}: ProductQuantitySectionProps) {
  const unit = getUnitFor(productType)
  const availableSubtypes = getSubtypesFor(productType)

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
                setSubtype(subs[0])
                setEggSize(val === "EGG" ? "MEDIUM" : undefined)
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
