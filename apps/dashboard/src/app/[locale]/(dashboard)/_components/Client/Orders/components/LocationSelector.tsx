/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order*/
"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"
import { PROVINCES_FORM_OPTIONS } from "@package/utils"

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

import type { OrderInput } from "@package/validations"
import type { Control } from "react-hook-form"

type LocationSelectorProps = {
  province: string
  district: string
  tehsil: string
  control: Control<OrderInput>
  onProvinceChange: (value: string) => void
  onDistrictChange: (value: string) => void
  onTehsilChange: (value: string) => void
}

// Use shared province constants
const PROVINCES = PROVINCES_FORM_OPTIONS

export function LocationSelector({
  province,
  control,
  onProvinceChange,
  onDistrictChange,
  onTehsilChange,
}: LocationSelectorProps) {
  const { t } = useTranslation(["orderCreate", "common"])
  const [, setSelectedProvince] = useState(province)

  const handleProvinceChange = (value: string) => {
    setSelectedProvince(value)
    onProvinceChange(value)
  }

  return (
    <div className="space-y-4">
      <FormField
        control={control}
        name="deliveryProvince"
        render={({ field }) => (
          <FormItem data-field="deliveryProvince">
            <FormLabel>{t("locationSelector.province")}</FormLabel>
            <Select
              value={field.value}
              onValueChange={(value) => {
                field.onChange(value)
                handleProvinceChange(value)
              }}
            >
              <FormControl>
                <SelectTrigger className="h-12">
                  <SelectValue
                    placeholder={t("locationSelector.selectProvince")}
                  />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {PROVINCES.map((provinceOption) => (
                  <SelectItem
                    key={provinceOption.value}
                    value={provinceOption.value}
                  >
                    {t("common:provinces." + provinceOption.value, {
                      defaultValue: provinceOption.label,
                    })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="deliveryDistrict"
        render={({ field }) => (
          <FormItem data-field="deliveryDistrict">
            <FormLabel>{t("locationSelector.district")}</FormLabel>
            <FormControl>
              <Input
                className="h-12"
                placeholder={t("locationSelector.districtPlaceholder")}
                {...field}
                onChange={(e) => {
                  field.onChange(e.target.value)
                  onDistrictChange(e.target.value)
                }}
              />
            </FormControl>
            <p className="mt-1 text-sm font-medium text-green-600">
              {t("locationSelector.districtHelp")}
            </p>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="deliveryTehsil"
        render={({ field }) => (
          <FormItem data-field="deliveryTehsil">
            <FormLabel>{t("locationSelector.tehsil")}</FormLabel>
            <FormControl>
              <Input
                className="h-12"
                placeholder={t("locationSelector.tehsilPlaceholder")}
                {...field}
                onChange={(e) => {
                  field.onChange(e.target.value)
                  onTehsilChange(e.target.value)
                }}
              />
            </FormControl>
            <p className="mt-1 text-sm font-medium text-green-600">
              {t("locationSelector.tehsilHelp")}
            </p>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}
