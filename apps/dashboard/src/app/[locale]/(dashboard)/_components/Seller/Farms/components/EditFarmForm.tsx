"use client"

import { useEffect, useState } from "react"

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
import { AlertCircle, ArrowLeft, Save } from "lucide-react"
import { useForm } from "react-hook-form"

import { checkAddressRestriction } from "@/lib/addressRestrictionUtils"
import { mockFarms } from "@/lib/mock/sellerData"

import { AddressRestrictionAlert } from "./AddressRestrictionAlert"
import { FarmAddressInput } from "./FarmAddressInput"
import { FarmEditHeader } from "./FarmEditHeader"
import { FarmLocationFields } from "./FarmLocationFields"
import { FarmStatusToggle } from "./FarmStatusToggle"
import { FarmTypeSelect } from "./FarmTypeSelect"
import { ProductionCapacityFields } from "./ProductionCapacityFields"

interface EditFarmFormProps {
  farmId: string
  onBack: () => void
  onSuccess?: (farmId: string) => void
}

interface EditFarmFormData {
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
  farmStatus: "ACTIVE" | "INACTIVE" | "SUSPENDED"
}

export function EditFarmForm({
  farmId,
  onBack,
  onSuccess,
}: EditFarmFormProps): JSX.Element {
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [farmType, setFarmType] = useState<"CHICKEN" | "EGG" | "MILK">(
    "CHICKEN"
  )
  const [addressRestriction, setAddressRestriction] = useState<{
    isRestricted: boolean
    remainingDays: number
    message: string | null
  }>({ isRestricted: false, remainingDays: 0, message: null })

  const form = useForm<EditFarmFormData>({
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
      farmStatus: "ACTIVE",
    },
  })

  // Load farm data
  useEffect(() => {
    const loadFarmData = async () => {
      try {
        setInitialLoading(true)
        setError(null)

        // Get mock farm data
        const mockFarm = mockFarms.find((farm) => farm.id === farmId)

        if (!mockFarm) {
          setError("Farm not found")
          return
        }

        // Populate form with existing data
        const formData: EditFarmFormData = {
          name: mockFarm.name,
          type: mockFarm.type,
          address: mockFarm.location?.fullAddress || "",
          province: mockFarm.location?.province || "",
          tehsil: mockFarm.location?.city || "",
          district: mockFarm.location?.city || "",
          latitude: mockFarm.location?.coordinates?.lat,
          longitude: mockFarm.location?.coordinates?.lng,
          placeId: undefined,
          availableSellingCapacity: mockFarm.currentCapacity,
          totalDailyCapacity: mockFarm.totalCapacityDaily ?? 0,
          capacityUnit: mockFarm.capacityUnit,
          farmStatus: mockFarm.isVerified ? "ACTIVE" : "INACTIVE",
        }

        // Set form values
        Object.entries(formData).forEach(([key, value]) => {
          if (value !== undefined) {
            form.setValue(key as keyof EditFarmFormData, value)
          }
        })

        setFarmType(mockFarm.type)

        // Check address restriction
        const restriction = checkAddressRestriction(mockFarm.lastAddressUpdate)
        setAddressRestriction(restriction)

        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 500))
      } catch (err) {
        setError("Failed to load farm data")
      } finally {
        setInitialLoading(false)
      }
    }

    void loadFarmData()
  }, [farmId, form])

  const onSubmit = async () =>
    // data: EditFarmFormData
    {
      setLoading(true)
      try {
        // Simulate API call to update farm
        await new Promise((resolve) => setTimeout(resolve, 1000))

        // Show success message (in a real app, this would update the backend)
        onSuccess?.(farmId)
      } catch (error) {
        setError("Failed to update farm")
      } finally {
        setLoading(false)
      }
    }

  const handleFarmTypeChange = (value: "CHICKEN" | "EGG" | "MILK") => {
    setFarmType(value)
    form.setValue("type", value)

    // Update capacity unit based on farm type
    const unitMap = {
      CHICKEN: "KG" as const,
      EGG: "DOZEN" as const,
      MILK: "LITER" as const,
    }
    form.setValue("capacityUnit", unitMap[value])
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "bg-green-100 text-green-800"
      case "INACTIVE":
        return "bg-gray-100 text-gray-800"
      case "SUSPENDED":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (initialLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading farm data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <AlertCircle className="mx-auto mb-4 size-12 text-destructive" />
        <h3 className="mb-2 text-lg font-semibold">Failed to load farm data</h3>
        <p className="mb-4 text-muted-foreground">{error}</p>
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
      <FarmEditHeader
        farmStatus={form.watch("farmStatus")}
        getStatusColor={getStatusColor}
        onBack={onBack}
      />

      <Card className="border-0 bg-gradient-to-br from-white to-gray-50 shadow-xl">
        <CardHeader className="border-b border-gray-100 bg-gradient-to-r from-blue-50 to-green-50">
          <CardTitle className="flex items-center gap-3 text-2xl font-semibold text-gray-900">
            <div className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 to-green-500">
              <Save className="size-6 text-white" />
            </div>
            Farm Information
          </CardTitle>
          <CardDescription className="text-gray-600">
            Update your farm details and settings
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8">
          <Form {...form}>
            <form className="space-y-8" onSubmit={form.handleSubmit(onSubmit)}>
              {/* Farm Status Toggle */}
              <FarmStatusToggle control={form.control} />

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
              <FarmTypeSelect
                control={form.control}
                onFarmTypeChange={handleFarmTypeChange}
              />

              {/* Farm Address */}
              <AddressRestrictionAlert restriction={addressRestriction} />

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
                        void form.trigger("address") // Trigger validation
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

              {/* Location Fields */}
              <FarmLocationFields
                control={form.control}
                disabled={addressRestriction.isRestricted}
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
                    <Select value={field.value} onValueChange={field.onChange}>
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

              {/* Capacity Fields - extracted to child component to reduce depth */}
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
                      Updating Farm...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Save className="size-4" />
                      Update Farm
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
