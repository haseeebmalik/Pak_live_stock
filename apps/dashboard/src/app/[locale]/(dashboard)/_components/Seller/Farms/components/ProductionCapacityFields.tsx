/* eslint-disable  no-nested-ternary */
"use client"

import { Input } from "@package/ui/input"

import type { UseFormReturn } from "react-hook-form"

export type FarmType = "CHICKEN" | "EGG" | "MILK"

export interface ProductionCapacityFieldsProps {
  farmType: FarmType
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Generic form type for compatibility
  form: UseFormReturn<any>
  /** If true, capacity fields will be displayed as read-only */
  readOnly?: boolean
}

export function ProductionCapacityFields({
  farmType,
  form,
  readOnly = false,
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
        {farmType === "CHICKEN"
          ? "Available Selling Capacity"
          : "Production Capacity"}
      </h3>
      <p className="mb-6 text-sm text-gray-600">
        {readOnly
          ? farmType === "CHICKEN"
            ? "Current available selling capacity (read-only)"
            : "Current production capacity (read-only)"
          : farmType === "CHICKEN"
            ? "Specify your farm's current available selling capacity"
            : "Specify your farm's current production and selling capacity"}
      </p>

      {farmType === "CHICKEN" ? (
        <div className="space-y-2">
          <label
            className="flex items-center gap-2 text-sm font-semibold text-gray-700"
            htmlFor="availableSellingCapacity"
          >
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
          </label>
          <div className="flex items-center gap-2">
            {readOnly ? (
              <div className="flex h-10 w-32 items-center rounded-md border-2 border-gray-300 bg-gray-100 px-3 text-base font-semibold text-gray-700">
                {form.watch("availableSellingCapacity")?.toLocaleString() || 0}
              </div>
            ) : (
              <Input
                className="h-10 w-32 border-gray-300 text-base focus:border-green-500 focus:ring-green-500"
                id="availableSellingCapacity"
                min="0"
                placeholder="0"
                type="number"
                {...form.register("availableSellingCapacity", {
                  valueAsNumber: true,
                  required: "Available selling capacity is required",
                  min: {
                    value: 0,
                    message: "Capacity cannot be negative",
                  },
                })}
              />
            )}
            <span className="text-sm font-medium text-gray-600">
              {form.watch("capacityUnit") || "KG"}
            </span>
          </div>
          {!readOnly && form.formState.errors.availableSellingCapacity && (
            <p className="text-sm text-red-600">
              {String(form.formState.errors.availableSellingCapacity.message) ||
                "This field is required"}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <label
              className="flex items-center gap-2 text-sm font-semibold text-gray-700"
              htmlFor="availableDailyCapacity"
            >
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
              Available Daily Capacity
            </label>
            <div className="flex items-center gap-2">
              {readOnly ? (
                <div className="flex h-10 w-32 items-center rounded-md border-2 border-gray-300 bg-gray-100 px-3 text-base font-semibold text-gray-700">
                  {form.watch("availableDailyCapacity")?.toLocaleString() || 0}
                </div>
              ) : (
                <Input
                  className="h-10 w-32 border-gray-300 text-base focus:border-green-500 focus:ring-green-500"
                  id="availableDailyCapacity"
                  min="0"
                  placeholder="0"
                  type="number"
                  {...form.register("availableDailyCapacity", {
                    valueAsNumber: true,
                    required: "Available daily capacity is required",
                    min: {
                      value: 0,
                      message: "Capacity cannot be negative",
                    },
                  })}
                />
              )}
              <span className="text-sm font-medium text-gray-600">
                {form.watch("capacityUnit") || "KG"}
              </span>
            </div>
            {!readOnly && form.formState.errors.availableDailyCapacity && (
              <p className="text-sm text-red-600">
                {String(form.formState.errors.availableDailyCapacity.message) ||
                  "This field is required"}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <label
              className="flex items-center gap-2 text-sm font-semibold text-gray-700"
              htmlFor="totalDailyCapacity"
            >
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
            </label>
            <div className="flex items-center gap-2">
              {readOnly ? (
                <div className="flex h-10 w-32 items-center rounded-md border-2 border-gray-300 bg-gray-100 px-3 text-base font-semibold text-gray-700">
                  {form.watch("totalDailyCapacity")?.toLocaleString() || 0}
                </div>
              ) : (
                <Input
                  className="h-10 w-32 border-gray-300 text-base focus:border-green-500 focus:ring-green-500"
                  id="totalDailyCapacity"
                  min="0"
                  placeholder="0"
                  type="number"
                  {...form.register("totalDailyCapacity", {
                    valueAsNumber: true,
                    required: "Total daily capacity is required",
                    min: {
                      value: 0,
                      message: "Capacity cannot be negative",
                    },
                  })}
                />
              )}
              <span className="text-sm font-medium text-gray-600">
                {form.watch("capacityUnit") || "KG"}
              </span>
            </div>
            {!readOnly && form.formState.errors.totalDailyCapacity && (
              <p className="text-sm text-red-600">
                {String(form.formState.errors.totalDailyCapacity.message) ||
                  "This field is required"}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
