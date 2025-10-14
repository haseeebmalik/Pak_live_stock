"use client"

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@package/ui/form"
import { Input } from "@package/ui/input"

import type { Control } from "react-hook-form"

export type FarmType = "CHICKEN" | "EGG" | "MILK"

export type FarmFormData = {
  availableSellingCapacity: number
  totalDailyCapacity?: number
}

interface ProductionCapacityFieldsProps {
  farmType: FarmType
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Generic form control needs any for compatibility
  control: Control<any>
}

export function ProductionCapacityFields({
  farmType,
  control,
}: ProductionCapacityFieldsProps): JSX.Element {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-6">
      <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
        <svg
          className="size-5 text-green-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
          />
        </svg>
        Production Capacity
      </h3>
      <p className="mb-6 text-sm text-gray-600">
        Specify your farm&apos;s current production and selling capacity
      </p>

      {farmType === "CHICKEN" ? (
        <FormField
          control={control}
          name="availableSellingCapacity"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <svg
                  className="size-4 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                  />
                </svg>
                Available Selling Capacity
              </FormLabel>
              <FormControl>
                <Input
                  className="h-12 border-gray-300 text-base focus:border-green-500 focus:ring-green-500"
                  min="0"
                  placeholder="Enter available capacity to sell"
                  type="number"
                  {...field}
                  onChange={(e) =>
                    field.onChange(parseFloat(e.target.value) || 0)
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
          rules={{
            required: "Available selling capacity is required",
            min: { value: 0, message: "Capacity must be non-negative" },
          }}
        />
      ) : (
        <FormField
          control={control}
          name="totalDailyCapacity"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <svg
                  className="size-4 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                  />
                </svg>
                Total Daily Capacity
              </FormLabel>
              <FormControl>
                <Input
                  className="h-12 border-gray-300 text-base focus:border-green-500 focus:ring-green-500"
                  min="0"
                  placeholder="Enter total daily capacity"
                  type="number"
                  {...field}
                  onChange={(e) =>
                    field.onChange(parseFloat(e.target.value) || 0)
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
          rules={{
            required: "Total daily capacity is required",
            min: { value: 0, message: "Capacity must be non-negative" },
          }}
        />
      )}
    </div>
  )
}
