/* eslint-disable max-lines */
"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@package/ui/card"
import {
  Form,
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
import { useForm } from "react-hook-form"
// removed unused Textarea import per lint rules

import { FarmAddressInput } from "./FarmAddressInput"
import { FarmAddressPolicy } from "./FarmAddressPolicy"
import { ProductionCapacityFields } from "./ProductionCapacityFields"

interface CreateFarmFormProps {
  onBack: () => void
  onSuccess?: (farmId: string) => void
}

interface FarmFormData {
  name: string
  type: "CHICKEN" | "EGG" | "MILK"
  address: string
  province: string
  tehsil: string
  district: string
  latitude?: number
  longitude?: number
  placeId?: string
  availableSellingCapacity: number
  totalDailyCapacity?: number
  capacityUnit: "KG" | "DOZEN" | "LITER"
}

export function CreateFarmForm({
  onBack,
  onSuccess,
}: CreateFarmFormProps): JSX.Element {
  const [loading, setLoading] = useState(false)
  const [farmType, setFarmType] = useState<"CHICKEN" | "EGG" | "MILK">(
    "CHICKEN"
  )

  const form = useForm<FarmFormData>({
    defaultValues: {
      name: "",
      type: "CHICKEN",
      address: "",
      province: "",
      tehsil: "",
      district: "",
      latitude: undefined,
      longitude: undefined,
      placeId: undefined,
      availableSellingCapacity: 0,
      totalDailyCapacity: 0,
      capacityUnit: "KG",
    },
  })

  const onSubmit = async () =>
    // data: FarmFormData
    {
      setLoading(true)
      try {
        // TODO: Implement API call to create farm
        await new Promise((resolve) => setTimeout(resolve, 1000))
        onSuccess?.("FARM-123")
      } catch (error) {
        // Swallow error for now; replace with proper error handling/toast later
      } finally {
        setLoading(false)
      }
    }

  const handleFarmTypeChange = (value: "CHICKEN" | "EGG" | "MILK") => {
    setFarmType(value)
    form.setValue("type", value)

    // Reset capacity fields when type changes
    form.setValue("availableSellingCapacity", 0)
    form.setValue("totalDailyCapacity", 0)
  }

  const getCapacityUnitOptions = () => {
    switch (farmType) {
      case "CHICKEN":
        return [{ value: "KG", label: "Kilograms (KG)" }]
      case "EGG":
        return [{ value: "DOZEN", label: "Dozen" }]
      case "MILK":
        return [{ value: "LITER", label: "Liters" }]
      default:
        return []
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
      {/* Header with Back Button */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center">
        <Button
          className="mt-4 h-12 w-full border-gray-300 px-8 text-base font-medium hover:border-gray-400 hover:bg-gray-50 sm:mt-0 sm:w-auto"
          type="button"
          variant="outline"
          onClick={onBack}
        >
          <svg
            className="mr-2 size-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
            />
          </svg>
          Back
        </Button>

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Create New Farm
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Set up your farm to start selling your products on our marketplace
          </p>
        </div>
      </div>

      <Card className="border-0 bg-gradient-to-br from-white to-gray-50 shadow-xl">
        <CardHeader className="border-b border-gray-100 bg-gradient-to-r from-green-50 to-blue-50">
          <CardTitle className="flex items-center gap-3 text-2xl font-semibold text-gray-900">
            <div className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-r from-green-500 to-blue-500">
              <svg
                className="size-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </div>
            Farm Information
          </CardTitle>
          <CardDescription className="text-gray-600">
            Provide details about your farm to get started
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8">
          <Form {...form}>
            <form className="space-y-8" onSubmit={form.handleSubmit(onSubmit)}>
              {/* Farm Name */}
              <FormField
                control={form.control}
                name="name"
                rules={{ required: "Farm name is required" }}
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
                          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                        />
                      </svg>
                      Farm Name
                    </FormLabel>
                    <FormControl>
                      <Input
                        className="h-12 border-gray-300 text-base focus:border-green-500 focus:ring-green-500"
                        placeholder="Enter your farm name"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Farm Type */}
              <FormField
                control={form.control}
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
                      defaultValue={field.value}
                      onValueChange={handleFarmTypeChange}
                    >
                      <FormControl>
                        <SelectTrigger className="h-12 border-gray-300 text-base focus:border-blue-500 focus:ring-blue-500">
                          <SelectValue placeholder="Select your farm type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="CHICKEN">Chicken Farm</SelectItem>
                        <SelectItem value="EGG">Egg Farm</SelectItem>
                        <SelectItem value="MILK">Milk Farm</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Farm Address */}
              <FarmAddressPolicy />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FarmAddressInput
                      farmAddress={field.value}
                      latitude={form.watch("latitude")}
                      longitude={form.watch("longitude")}
                      onAddressChange={(value) => {
                        field.onChange(value)
                        void form.trigger("address")
                      }}
                      onCoordinatesChange={(lat, lng) => {
                        form.setValue("latitude", lat)
                        form.setValue("longitude", lng)
                      }}
                      onCoordinatesReset={() => {
                        form.setValue("latitude", undefined)
                        form.setValue("longitude", undefined)
                        form.setValue("placeId", undefined)
                      }}
                    />
                    <FormMessage />
                  </FormItem>
                )}
                rules={{
                  required: "Farm address is required",
                  validate: (value) => {
                    if (!value) return "Farm address is required"
                    // Check if it's a valid Google Maps URL
                    const urlPattern =
                      /^https?:\/\/(www\.)?(maps\.google\.|google\.com\/maps)/
                    if (!urlPattern.test(value)) {
                      return "Please provide a valid Google Maps URL"
                    }
                    return true
                  },
                }}
              />

              {/* Tehsil */}
              <FormField
                control={form.control}
                name="tehsil"
                rules={{ required: "Tehsil is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <svg
                        className="size-4 text-purple-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                        />
                        <path
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                        />
                      </svg>
                      Tehsil
                    </FormLabel>
                    <FormControl>
                      <Input
                        className="h-12 border-gray-300 text-base focus:border-purple-500 focus:ring-purple-500"
                        placeholder="Enter your tehsil"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* District */}
              <FormField
                control={form.control}
                name="district"
                rules={{ required: "District is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <svg
                        className="size-4 text-indigo-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                        />
                      </svg>
                      District
                    </FormLabel>
                    <FormControl>
                      <Input
                        className="h-12 border-gray-300 text-base focus:border-indigo-500 focus:ring-indigo-500"
                        placeholder="Enter your district"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Province */}
              <FormField
                control={form.control}
                name="province"
                rules={{ required: "Province is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <svg
                        className="size-4 text-emerald-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                        />
                      </svg>
                      Province
                    </FormLabel>
                    <Select
                      defaultValue={field.value}
                      onValueChange={field.onChange}
                    >
                      <FormControl>
                        <SelectTrigger className="h-12 border-gray-300 text-base focus:border-emerald-500 focus:ring-emerald-500">
                          <SelectValue placeholder="Select your province" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="PUNJAB">Punjab</SelectItem>
                        <SelectItem value="KP">
                          Khyber Pakhtunkhwa (KP)
                        </SelectItem>
                        <SelectItem value="SINDH">Sindh</SelectItem>
                        <SelectItem value="BALOCHISTAN">Balochistan</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Capacity Unit */}
              <FormField
                control={form.control}
                name="capacityUnit"
                rules={{ required: "Capacity unit is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <svg
                        className="size-4 text-indigo-600"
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
                      Capacity Unit
                    </FormLabel>
                    <Select
                      defaultValue={field.value}
                      onValueChange={field.onChange}
                    >
                      <FormControl>
                        <SelectTrigger className="h-12 border-gray-300 text-base focus:border-indigo-500 focus:ring-indigo-500">
                          <SelectValue placeholder="Select capacity unit" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {getCapacityUnitOptions().map((option) => (
                          <SelectItem
                            key={option.value}
                            className="py-3"
                            value={option.value}
                          >
                            <div className="flex items-center gap-3">
                              <div className="flex size-8 items-center justify-center rounded-full bg-indigo-100">
                                <svg
                                  className="size-4 text-indigo-600"
                                  fill="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                                </svg>
                              </div>
                              <div className="font-medium">{option.label}</div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Capacity Fields - Conditional based on farm type */}
              <ProductionCapacityFields
                control={form.control}
                farmType={farmType}
              />

              <div className="flex justify-center border-t border-gray-200 pt-8 sm:justify-end">
                <Button
                  className="h-12 bg-gradient-to-r from-orange-500 via-orange-600 to-red-600 px-8 text-base font-medium text-white shadow-lg transition-all duration-200 hover:from-orange-600 hover:via-orange-700 hover:to-red-700 hover:shadow-xl"
                  disabled={loading}
                  type="submit"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <svg
                        className="size-4 animate-spin"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          fill="currentColor"
                        />
                      </svg>
                      Creating Farm...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <svg
                        className="size-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                        />
                      </svg>
                      Create Farm
                    </div>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
