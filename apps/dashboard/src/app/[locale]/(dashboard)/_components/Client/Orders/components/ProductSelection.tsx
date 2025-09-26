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
  EGG_SIZE_WEIGHTS,
  EGG_SIZES,
  type EggSize,
  FARM_PRODUCT_TYPES,
  getSubtypesFor,
} from "@package/utils"

import type { $Enums } from "@package/db"

type ProductSelectionProps = {
  productType: $Enums.FarmType
  subtype: string
  size?: EggSize
  onProductTypeChange: (value: $Enums.FarmType) => void
  onSubtypeChange: (value: string) => void
  onSizeChange: (value: EggSize) => void
}

export function ProductSelection({
  productType,
  subtype,
  size,
  onProductTypeChange,
  onSubtypeChange,
  onSizeChange,
}: ProductSelectionProps) {
  const availableSubtypes = getSubtypesFor(productType)

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <div className="space-y-2">
        <Label htmlFor="productType">Product Type</Label>
        <Select value={productType} onValueChange={onProductTypeChange}>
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
        <Label htmlFor="subtype">Subtype</Label>
        <Select value={subtype} onValueChange={onSubtypeChange}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {availableSubtypes.map((subtypeOption: string) => (
              <SelectItem key={subtypeOption} value={subtypeOption}>
                {subtypeOption}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {productType === "EGG" && (
        <div className="space-y-2">
          <Label htmlFor="size">Size</Label>
          <Select
            value={size}
            onValueChange={(value) => onSizeChange(value as EggSize)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select size" />
            </SelectTrigger>
            <SelectContent>
              {EGG_SIZES.map((sizeOption) => (
                <SelectItem key={sizeOption} value={sizeOption}>
                  {sizeOption} ({EGG_SIZE_WEIGHTS[sizeOption]})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  )
}
