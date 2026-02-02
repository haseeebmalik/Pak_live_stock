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

import type { Control } from "react-hook-form"

type FarmLocationSelectorProps = {
  province: string
  district: string
  tehsil: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Control is provided by react-hook-form generics here
  control: Control<any>
  onProvinceChange: (value: string) => void
  onDistrictChange: (value: string) => void
  onTehsilChange: (value: string) => void
  disabled?: boolean
  /** When provided (e.g. "editFarm", "createFarm"), labels and placeholders use this namespace */
  translationNs?: "editFarm" | "createFarm"
}

// Use shared province constants
const PROVINCES = PROVINCES_FORM_OPTIONS

export function FarmLocationSelector({
  province,
  control,
  onProvinceChange,
  onDistrictChange,
  onTehsilChange,
  disabled,
  translationNs,
}: FarmLocationSelectorProps) {
  const [, setSelectedProvince] = useState(province)
  const { t } = useTranslation([translationNs ?? "editFarm", "common"])
  const loc = translationNs
    ? {
        province: t("location.province"),
        district: t("location.district"),
        tehsil: t("location.tehsil"),
        selectProvince: t("location.selectProvince"),
        districtPlaceholder: t("location.districtPlaceholder"),
        tehsilPlaceholder: t("location.tehsilPlaceholder"),
        districtHint: t("location.districtHint"),
        tehsilHint: t("location.tehsilHint"),
      }
    : {
        province: "Province *",
        district: "District *",
        tehsil: "Tehsil *",
        selectProvince: "Select Province",
        districtPlaceholder:
          "Enter district name (e.g., Lahore, Karachi, Islamabad)",
        tehsilPlaceholder: "Enter tehsil name (e.g., Model Town, Gulberg, F-8)",
        districtHint:
          "Please enter the correct district name so buyer can find you easily",
        tehsilHint:
          "Please enter the correct tehsil/area name so buyer can find you easily",
      }

  const handleProvinceChange = (value: string) => {
    setSelectedProvince(value)
    onProvinceChange(value)
  }

  return (
    <div className="space-y-4">
      <FormField
        control={control}
        name="province"
        render={({ field }) => (
          <FormItem data-field="province">
            <FormLabel>{loc.province}</FormLabel>
            <Select
              disabled={disabled}
              value={field.value}
              onValueChange={(value) => {
                field.onChange(value)
                handleProvinceChange(value)
              }}
            >
              <FormControl>
                <SelectTrigger className="h-12">
                  <SelectValue placeholder={loc.selectProvince} />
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
        name="district"
        render={({ field }) => (
          <FormItem data-field="district">
            <FormLabel>{loc.district}</FormLabel>
            <FormControl>
              <Input
                className="h-12"
                disabled={disabled}
                placeholder={loc.districtPlaceholder}
                {...field}
                onChange={(e) => {
                  field.onChange(e.target.value)
                  onDistrictChange(e.target.value)
                }}
              />
            </FormControl>
            <p className="mt-1 text-sm font-medium text-blue-600">
              {loc.districtHint}
            </p>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="tehsil"
        render={({ field }) => (
          <FormItem data-field="tehsil">
            <FormLabel>{loc.tehsil}</FormLabel>
            <FormControl>
              <Input
                className="h-12"
                disabled={disabled}
                placeholder={loc.tehsilPlaceholder}
                {...field}
                onChange={(e) => {
                  field.onChange(e.target.value)
                  onTehsilChange(e.target.value)
                }}
              />
            </FormControl>
            <p className="mt-1 text-sm font-medium text-blue-600">
              {loc.tehsilHint}
            </p>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}
