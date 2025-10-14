"use client"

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

import type { Control } from "react-hook-form"

type FarmType = "CHICKEN" | "EGG" | "MILK"

type FarmTypeSelectProps = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Generic form control needs any for compatibility
  control: Control<any>
  onFarmTypeChange: (value: FarmType) => void
}

export function FarmTypeSelect({
  control,
  onFarmTypeChange,
}: FarmTypeSelectProps): JSX.Element {
  return (
    <FormField
      control={control}
      name="type"
      rules={{ required: "Farm type is required" }}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <svg
              className="size-4 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
              />
            </svg>
            Farm Type
          </FormLabel>
          <Select
            value={field.value}
            onValueChange={(v) => onFarmTypeChange(v as FarmType)}
          >
            <FormControl>
              <SelectTrigger className="h-12 border-gray-300 text-base focus:border-blue-500 focus:ring-blue-500">
                <SelectValue placeholder="Select your farm type" />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              <SelectItem className="py-3" value="CHICKEN">
                Chicken Farm
              </SelectItem>
              <SelectItem className="py-3" value="EGG">
                Egg Farm
              </SelectItem>
              <SelectItem className="py-3" value="MILK">
                Milk Farm
              </SelectItem>
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
