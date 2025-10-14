"use client"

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

type FarmLocationFieldsProps = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<any>
  disabled: boolean
}

export function FarmLocationFields({
  control,
  disabled,
}: FarmLocationFieldsProps): JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      <FormField
        control={control}
        name="tehsil"
        rules={{ required: "Tehsil is required" }}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm font-semibold text-gray-700">
              Tehsil
            </FormLabel>
            <FormControl>
              <Input
                className="h-12 border-gray-300 text-base focus:border-purple-500 focus:ring-purple-500"
                disabled={disabled}
                placeholder="Enter your tehsil"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="district"
        rules={{ required: "District is required" }}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm font-semibold text-gray-700">
              District
            </FormLabel>
            <FormControl>
              <Input
                className="h-12 border-gray-300 text-base focus:border-indigo-500 focus:ring-indigo-500"
                disabled={disabled}
                placeholder="Enter your district"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="province"
        rules={{ required: "Province is required" }}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm font-semibold text-gray-700">
              Province
            </FormLabel>
            <Select
              disabled={disabled}
              value={field.value}
              onValueChange={field.onChange}
            >
              <FormControl>
                <SelectTrigger className="h-12 border-gray-300 text-base focus:border-emerald-500 focus:ring-emerald-500">
                  <SelectValue placeholder="Select your province" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="PUNJAB">Punjab</SelectItem>
                <SelectItem value="KP">Khyber Pakhtunkhwa (KP)</SelectItem>
                <SelectItem value="SINDH">Sindh</SelectItem>
                <SelectItem value="BALOCHISTAN">Balochistan</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}
