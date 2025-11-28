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

// Pakistan provinces
const PROVINCES = [
  { value: "PUNJAB", label: "Punjab" },
  { value: "SINDH", label: "Sindh" },
  { value: "KP", label: "Khyber Pakhtunkhwa (KP)" },
  { value: "BALOCHISTAN", label: "Balochistan" },
]

export function LocationSelector({
  province,
  control,
  onProvinceChange,
  onDistrictChange,
  onTehsilChange,
}: LocationSelectorProps) {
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
            <FormLabel>Province *</FormLabel>
            <Select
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
        name="deliveryDistrict"
        render={({ field }) => (
          <FormItem data-field="deliveryDistrict">
            <FormLabel>District *</FormLabel>
            <FormControl>
              <Input
                className="h-12"
                placeholder="Enter district name (e.g., Lahore, Karachi, Islamabad)"
                {...field}
                onChange={(e) => {
                  field.onChange(e.target.value)
                  onDistrictChange(e.target.value)
                }}
              />
            </FormControl>
            <p className="mt-1 text-sm font-medium text-green-600">
              Please enter the correct district name for accurate delivery
              location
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
            <FormLabel>Tehsil *</FormLabel>
            <FormControl>
              <Input
                className="h-12"
                placeholder="Enter tehsil name (e.g., Model Town, Gulberg, F-8)"
                {...field}
                onChange={(e) => {
                  field.onChange(e.target.value)
                  onTehsilChange(e.target.value)
                }}
              />
            </FormControl>
            <p className="mt-1 text-sm font-medium text-green-600">
              Please enter the correct tehsil/area name for accurate delivery
              location
            </p>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}
