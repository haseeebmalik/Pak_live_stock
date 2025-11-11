"use client"

import { useCallback, useEffect, useState } from "react"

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
  EGG_CATEGORIES,
  EGG_SIZE_WEIGHTS,
  EGG_SIZES,
  type EggCategory,
  type EggSize,
  // FARM_PRODUCT_TYPES,
  getEggSubtypesFor,
  getSubtypesFor,
} from "@package/utils"
import { X } from "lucide-react"
import { useFormContext, useWatch } from "react-hook-form"

import type { $Enums } from "@package/db"
import type { OrderInput } from "@package/validations"
import type { Control } from "react-hook-form"

import { api } from "@/lib/trpc/react"

type ProductSelectionProps = {
  productType: $Enums.FarmType
  subtype: string
  size?: EggSize
  control: Control<OrderInput>
  onProductTypeChange: (value: $Enums.FarmType) => void
  onSubtypeChange: (value: string) => void
  onSizeChange: (value: EggSize) => void
  eggCategory?: EggCategory
  onEggCategoryChange?: (value: EggCategory) => void
}

export function ProductSelection({
  productType,
  control,
  onProductTypeChange,
  onSubtypeChange,
  onSizeChange,
  eggCategory,
  onEggCategoryChange,
}: ProductSelectionProps) {
  const { setValue } = useFormContext<OrderInput>()

  // Farm name filter state with debouncing
  const [farmNameFilter, setFarmNameFilter] = useState("")
  const [, setDebouncedFarmName] = useState("")

  // Watch the productType value from the form
  const watchedProductType = useWatch({
    control,
    name: "productType",
  })

  // Ensure productType is always set to CHICKEN for MVP
  useEffect(() => {
    if (watchedProductType !== "CHICKEN") {
      setValue("productType", "CHICKEN")
      onProductTypeChange("CHICKEN")
    }
  }, [watchedProductType, setValue, onProductTypeChange])

  // Debounce farm name filter (3 seconds delay) - same pattern as view all order page
  useEffect(() => {
    // If empty, clear immediately
    if (farmNameFilter === "") {
      setDebouncedFarmName("")
      return
    }

    // Set timeout - will be cleared if user types again (cleanup function handles it)
    const t = setTimeout(() => {
      setDebouncedFarmName(farmNameFilter.trim())
    }, 3000) // 3 seconds debounce delay

    // Cleanup: clear timeout if farmNameFilter changes before 3 seconds
    return () => clearTimeout(t)
  }, [farmNameFilter])

  // Fetch seller's farms - only sellers can view their own farms
  // Always filter by CHICKEN for MVP
  const { isLoading: isLoadingFarms } = api.farm.getMyFarms.useQuery({
    productType: "CHICKEN", // Always CHICKEN for MVP
  })

  // Filter farms on frontend by farm name only
  // Product type is always CHICKEN for MVP (enforced by useEffect above)
  // const farms = allFarms.filter((farm) => {
  //   // Only show CHICKEN farms for MVP
  //   if (farm.type !== "CHICKEN") {
  //     return false
  //   }
  //
  //   // Filter by farm name if provided
  //   if (debouncedFarmName && debouncedFarmName.trim()) {
  //     const searchTerm = debouncedFarmName.trim().toLowerCase()
  //     return farm.name.toLowerCase().includes(searchTerm)
  //   }
  //
  //   return true
  // })

  const handleFarmNameFilterChange = useCallback((value: string) => {
    setFarmNameFilter(value)
  }, [])

  const availableSubtypes =
    productType === "EGG" && eggCategory
      ? (getEggSubtypesFor(eggCategory as EggCategory) as readonly string[])
      : getSubtypesFor(productType)

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {/* Farm Name Filter - First filter with debouncing */}
      <FormItem>
        <FormLabel>Farm Name</FormLabel>
        <div className="relative">
          <Input
            placeholder="farm name..."
            value={farmNameFilter}
            onChange={(e) => handleFarmNameFilterChange(e.target.value)}
          />
          {farmNameFilter && (
            <button
              className="absolute right-1 top-1/2 -translate-y-1/2 rounded p-1 hover:bg-gray-100"
              type="button"
              onClick={() => handleFarmNameFilterChange("")}
            >
              <X className="size-3" />
            </button>
          )}
        </div>
        {isLoadingFarms && farmNameFilter && (
          <p className="text-xs text-muted-foreground">Searching farms...</p>
        )}
      </FormItem>

      {/* Product Type Filter - Commented out for MVP */}
      {/* Product type is always CHICKEN for MVP (enforced by useEffect above) */}
      {/* TODO: Uncomment this when ready to support multiple product types */}
      {/* <FormField
        control={control}
        name="productType"
        render={({ field }) => (
          <FormItem data-field="productType">
            <FormLabel>Product Type</FormLabel>
            <Select
              value={field.value}
              onValueChange={(value) => {
                field.onChange(value)
                onProductTypeChange(value as $Enums.FarmType)
              }}
            >
              <FormControl>
                <SelectTrigger>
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
      /> */}

      {productType === "EGG" && onEggCategoryChange && (
        <FormField
          control={control}
          name="eggCategory"
          render={({ field }) => (
            <FormItem data-field="eggCategory">
              <FormLabel>Egg Category</FormLabel>
              <Select
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value)
                  onEggCategoryChange(value as EggCategory)
                }}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {EGG_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat === "TABLE_EGGS" ? "Table Eggs" : "Hatching Eggs"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {availableSubtypes.length > 0 && (
        <FormField
          control={control}
          name="productSubType"
          render={({ field }) => (
            <FormItem data-field="productSubType">
              <FormLabel>Subtype</FormLabel>
              <Select
                key={`${productType}-${field.value}`}
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value)
                  onSubtypeChange(value)
                }}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select subtype" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {availableSubtypes.map((subtypeOption: string) => (
                    <SelectItem key={subtypeOption} value={subtypeOption}>
                      {subtypeOption}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {productType === "EGG" && (
        <FormField
          control={control}
          name="eggSize"
          render={({ field }) => (
            <FormItem data-field="eggSize">
              <FormLabel>Size</FormLabel>
              <Select
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value)
                  onSizeChange(value as EggSize)
                }}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {EGG_SIZES.map((sizeOption) => (
                    <SelectItem key={sizeOption} value={sizeOption}>
                      {sizeOption} ({EGG_SIZE_WEIGHTS[sizeOption]})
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
  )
}
