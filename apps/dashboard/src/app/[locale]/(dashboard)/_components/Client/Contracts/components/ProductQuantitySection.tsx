"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@package/ui/form"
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
  EGG_CATEGORIES,
  EGG_SIZE_WEIGHTS,
  EGG_SIZES,
  type EggCategory,
  FARM_PRODUCT_TYPES,
  formatProductDisplay,
  getEggSubtypesFor,
  getSubtypesFor,
  getUnitFor,
} from "@package/utils"
import { Minus, Plus } from "lucide-react"

import type { $Enums } from "@package/db"
import type { ContractInput } from "@package/validations"
import type { UseFormReturn } from "react-hook-form"

type ProductQuantitySectionProps = {
  form: UseFormReturn<ContractInput>
  minQuantity: number
}

export function ProductQuantitySection({
  form,
  minQuantity,
}: ProductQuantitySectionProps) {
  const productType = form.watch("productType")
  const productSubType = form.watch("productSubType")
  const eggSize = form.watch("eggSize")
  const eggCategory = form.watch("eggCategory")
  const quantity = form.watch("quantity")

  const unit = getUnitFor(productType)
  const availableSubtypes =
    productType === "EGG" && eggCategory
      ? (getEggSubtypesFor(eggCategory as EggCategory) as readonly string[])
      : getSubtypesFor(productType)

  const adjustQuantity = (delta: number) => {
    const currentQuantity = parseInt(quantity) || minQuantity
    const next = Math.max(minQuantity, currentQuantity + delta)
    form.setValue("quantity", next.toString())
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Product & Quantity</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField
            control={form.control}
            name="productType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Product Type</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={(v) => {
                    const val = v as $Enums.FarmType
                    field.onChange(val)
                    const subs = getSubtypesFor(val)
                    if (val === "EGG") {
                      const cat = "TABLE_EGGS" as EggCategory
                      form.setValue("eggCategory", cat)
                      const eggSubs = getEggSubtypesFor(cat)
                      form.setValue("productSubType", eggSubs[0])
                      form.setValue("eggSize", "MEDIUM")
                    } else {
                      form.setValue("eggCategory", undefined)
                      form.setValue("productSubType", subs[0])
                      form.setValue("eggSize", undefined)
                    }
                    form.setValue("quantity", minQuantity.toString())
                  }}
                >
                  <FormControl>
                    <SelectTrigger
                      data-field="productType"
                      data-name="productType"
                    >
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {FARM_PRODUCT_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {productType === "EGG" && (
            <FormField
              control={form.control}
              name="eggCategory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Egg Category</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={(v) => {
                      const cat = v as EggCategory
                      field.onChange(cat)
                      const subs = getEggSubtypesFor(cat)
                      form.setValue("productSubType", subs[0])
                    }}
                  >
                    <FormControl>
                      <SelectTrigger
                        data-field="eggCategory"
                        data-name="eggCategory"
                      >
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {EGG_CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat === "TABLE_EGGS"
                            ? "Table Eggs"
                            : "Hatching Eggs"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <FormField
            control={form.control}
            name="productSubType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Subtype</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger
                      data-field="productSubType"
                      data-name="productSubType"
                    >
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {availableSubtypes.map((st) => (
                      <SelectItem key={st} value={st}>
                        {st}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {productType === "EGG" && (
            <FormField
              control={form.control}
              name="eggSize"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Size</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger data-field="eggSize" data-name="eggSize">
                        <SelectValue placeholder="Select size" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {EGG_SIZES.map((size) => (
                        <SelectItem key={size} value={size}>
                          {size} ({EGG_SIZE_WEIGHTS[size]})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {productType === "CHICKEN" && (
            <FormField
              control={form.control}
              name="weightRangeInKgPerUnit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Weight Range (per piece)</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger
                        data-field="weightRangeInKgPerUnit"
                        data-name="weightRangeInKgPerUnit"
                      >
                        <SelectValue placeholder="Select weight range" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {CHICKEN_WEIGHT_RANGES.map((range) => (
                        <SelectItem key={range} value={range}>
                          {CHICKEN_WEIGHT_RANGE_LABELS[range]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </div>

        <FormField
          control={form.control}
          name="quantity"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Quantity ({unit})
                <Badge className="ml-2" variant="secondary">
                  Min: {minQuantity} {unit}
                </Badge>
              </FormLabel>
              <div className="flex items-center space-x-2">
                <Button
                  disabled={parseInt(field.value) <= minQuantity}
                  size="icon"
                  type="button"
                  variant="outline"
                  onClick={() => adjustQuantity(-50)}
                >
                  <Minus className="size-4" />
                </Button>
                <FormControl>
                  <Input
                    className="text-center"
                    data-field="quantity"
                    data-name="quantity"
                    min={minQuantity}
                    type="number"
                    {...field}
                    onChange={(e) => {
                      const value = parseInt(e.target.value) || minQuantity
                      field.onChange(value.toString())
                    }}
                  />
                </FormControl>
                <Button
                  size="icon"
                  type="button"
                  variant="outline"
                  onClick={() => adjustQuantity(50)}
                >
                  <Plus className="size-4" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                {formatProductDisplay(productType, productSubType, eggSize)}
                {productType === "EGG" &&
                  eggSize &&
                  ` (${EGG_SIZE_WEIGHTS[eggSize]})`}{" "}
                - {field.value} {unit}
              </p>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  )
}
