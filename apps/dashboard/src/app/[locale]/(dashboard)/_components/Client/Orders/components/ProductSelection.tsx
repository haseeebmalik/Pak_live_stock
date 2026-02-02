/* eslint-disable import/order, sort-imports */
"use client"

import { useEffect } from "react"
import { useTranslation } from "react-i18next"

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
  EGG_CATEGORIES,
  EGG_SIZE_WEIGHTS,
  EGG_SIZES,
  type EggCategory,
  type EggSize,
  // FARM_PRODUCT_TYPES,
  getEggSubtypesFor,
  getSubtypesFor,
} from "@package/utils"
import { useFormContext, useWatch } from "react-hook-form"

import type { $Enums } from "@package/db"
import type { OrderInput } from "@package/validations"
import type { Control } from "react-hook-form"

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
  const { t } = useTranslation("orderCreate")
  const { setValue } = useFormContext<OrderInput>()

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

  const availableSubtypes =
    productType === "EGG" && eggCategory
      ? (getEggSubtypesFor(eggCategory as EggCategory) as readonly string[])
      : getSubtypesFor(productType)

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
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
              <FormLabel>{t("productSelection.eggCategory")}</FormLabel>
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
                      {cat === "TABLE_EGGS"
                        ? t("productSelection.tableEggs")
                        : t("productSelection.hatchingEggs")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {/* Subtype field - Hidden for CHICKEN as it's shown in the grid layout below */}
      {availableSubtypes.length > 0 && productType !== "CHICKEN" && (
        <FormField
          control={control}
          name="productSubType"
          render={({ field }) => (
            <FormItem data-field="productSubType">
              <FormLabel>{t("form.subtype")}</FormLabel>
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
                    <SelectValue placeholder={t("form.selectSubtype")} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {availableSubtypes.map((subtypeOption: string) => (
                    <SelectItem key={subtypeOption} value={subtypeOption}>
                      {t(`productSelection.subtypes.${subtypeOption}`, {
                        defaultValue: subtypeOption,
                      })}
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
              <FormLabel>{t("productSelection.size")}</FormLabel>
              <Select
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value)
                  onSizeChange(value as EggSize)
                }}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue
                      placeholder={t("productSelection.selectSize")}
                    />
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
