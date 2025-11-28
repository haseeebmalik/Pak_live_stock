"use client"

import { useState } from "react"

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
}

// Pakistan provinces
const PROVINCES = [
  { value: "PUNJAB", label: "Punjab" },
  { value: "KP", label: "Khyber Pakhtunkhwa (KP)" },
  { value: "SINDH", label: "Sindh" },
  { value: "BALOCHISTAN", label: "Balochistan" },
]

export function FarmLocationSelector({
  province,
  control,
  onProvinceChange,
  onDistrictChange,
  onTehsilChange,
  disabled,
}: FarmLocationSelectorProps) {
  const [, setSelectedProvince] = useState(province)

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
            <FormLabel>Province *</FormLabel>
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
                  <SelectValue placeholder="Select Province" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {PROVINCES.map((provinceOption) => (
                  <SelectItem
                    key={provinceOption.value}
                    value={provinceOption.value}
                  >
                    {provinceOption.label}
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
            <FormLabel>District *</FormLabel>
            <FormControl>
              <Input
                className="h-12"
                disabled={disabled}
                placeholder="Enter district name (e.g., Lahore, Karachi, Islamabad)"
                {...field}
                onChange={(e) => {
                  field.onChange(e.target.value)
                  onDistrictChange(e.target.value)
                }}
              />
            </FormControl>
            <p className="mt-1 text-sm font-medium text-blue-600">
              Please enter the correct district name so buyer can find you
              easily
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
            <FormLabel>Tehsil *</FormLabel>
            <FormControl>
              <Input
                className="h-12"
                disabled={disabled}
                placeholder="Enter tehsil name (e.g., Model Town, Gulberg, F-8)"
                {...field}
                onChange={(e) => {
                  field.onChange(e.target.value)
                  onTehsilChange(e.target.value)
                }}
              />
            </FormControl>
            <p className="mt-1 text-sm font-medium text-blue-600">
              Please enter the correct tehsil/area name so buyer can find you
              easily
            </p>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}
