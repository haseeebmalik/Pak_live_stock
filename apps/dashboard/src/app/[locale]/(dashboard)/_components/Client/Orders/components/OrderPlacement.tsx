/* eslint-disable react/jsx-max-depth */
"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import { Calendar } from "@package/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@package/ui/popover"
import { RadioGroup, RadioGroupItem } from "@package/ui/radio-group"
import { Separator } from "@package/ui/separator"
import { cn } from "@package/utils"
import {
  type ChickenWeightRange,
  EGG_SIZE_WEIGHTS,
  type EggCategory,
  type EggSize,
  formatProductDisplay,
  getEggSubtypesFor,
  getSubtypesFor,
  getUnitFor,
} from "@package/utils"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

import type { $Enums } from "@package/db"

import { formatDate, formatTimeRange } from "@/lib/buyerStatusAndDateUtils"

import { DeliveryAddressInput } from "./DeliveryAddressInput"
import { OrderSummary } from "./OrderSummary"
import { ProductSelection } from "./ProductSelection"
import { QuantitySelection } from "./QuantitySelection"
import { TimeSlotSelection } from "./TimeSlotSelection"
import { WeightRangeSelection } from "./WeightRangeSelection"

type OrderFormData = {
  productType: $Enums.FarmType
  subtype: string
  size?: EggSize
  weightRange?: ChickenWeightRange
  quantity: number
  deliveryDate: Date | undefined
  deliveryTimeStart?: string // "HH:mm" 24h format
  deliveryTimeEnd?: string // "HH:mm" 24h format
  deliveryAddress: string
  latitude?: number
  longitude?: number
  placeId?: string
  hasOwnVehicle: string
  eggCategory?: EggCategory
}

const initialFormData: OrderFormData = {
  productType: "CHICKEN",
  subtype: "BROILER",
  weightRange: undefined,
  quantity: 100,
  deliveryDate: undefined,
  deliveryTimeStart: undefined,
  deliveryTimeEnd: undefined,
  deliveryAddress: "",
  latitude: undefined,
  longitude: undefined,
  placeId: undefined,
  hasOwnVehicle: "no",
  eggCategory: undefined,
}

export function OrderPlacement() {
  const router = useRouter()
  const [formData, setFormData] = useState<OrderFormData>(initialFormData)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const unit = getUnitFor(formData.productType)

  const parseTimeToMinutes = (hhmm?: string) => {
    if (!hhmm) return undefined
    const [h, m] = hhmm.split(":").map((n) => parseInt(n, 10))
    if (Number.isNaN(h) || Number.isNaN(m)) return undefined
    return h * 60 + m
  }

  const isTimeSlotSelected = Boolean(
    formData.deliveryTimeStart && formData.deliveryTimeEnd
  )
  const timeStartMin = parseTimeToMinutes(formData.deliveryTimeStart)
  const timeEndMin = parseTimeToMinutes(formData.deliveryTimeEnd)
  const isTimeSlotValid =
    isTimeSlotSelected &&
    typeof timeStartMin === "number" &&
    typeof timeEndMin === "number" &&
    timeEndMin - timeStartMin >= 120

  // Get minimum order quantities based on product type
  const getMinQuantity = (productType: $Enums.FarmType) => {
    switch (productType) {
      case "CHICKEN":
        return 500 // kg
      case "EGG":
        return 100 // dozen
      case "MILK":
        return 50 // liters
      default:
        return 1
    }
  }

  const minQuantity = getMinQuantity(formData.productType)

  // Handle form field changes
  const updateFormData = <K extends keyof OrderFormData>(
    field: K,
    value: OrderFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  // Handle product type change
  const handleProductTypeChange = (value: $Enums.FarmType) => {
    const subtypes = getSubtypesFor(value)
    setFormData((prev) => ({
      ...prev,
      productType: value,
      subtype:
        value === "EGG" ? getEggSubtypesFor("TABLE_EGGS")[0] : subtypes[0],
      size: value === "EGG" ? "MEDIUM" : undefined,
      weightRange: value === "CHICKEN" ? undefined : undefined,
      quantity: getMinQuantity(value),
      eggCategory: value === "EGG" ? "TABLE_EGGS" : undefined,
    }))
  }

  const handleEggCategoryChange = (value: EggCategory) => {
    const subtypes = getEggSubtypesFor(value)
    setFormData((prev) => ({
      ...prev,
      eggCategory: value,
      subtype: subtypes[0],
    }))
  }

  // Handle quantity adjustment
  const adjustQuantity = (delta: number) => {
    const newQuantity = Math.max(minQuantity, formData.quantity + delta)
    updateFormData("quantity", newQuantity)
  }

  // Handle form submission
  const handleSubmit = async () => {
    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Reset form
    setFormData(initialFormData)
    setIsSubmitting(false)

    // Show success message (you can implement toast notification)
    alert("Order placed successfully! Sellers will start sending offers soon.")
  }

  const isFormValid =
    formData.quantity >= minQuantity &&
    formData.deliveryDate &&
    isTimeSlotValid &&
    formData.deliveryAddress.trim().length > 0 &&
    typeof formData.latitude === "number" &&
    typeof formData.longitude === "number"

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
      <div className="container mx-auto space-y-8 p-4">
        {/* Enhanced Header Section */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-orange-600 via-orange-700 to-red-700 p-4 text-white shadow-2xl sm:p-6 lg:p-8">
          {/* Background Pattern */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />

          {/* Navigation */}
          <div className="relative mb-4 sm:mb-6">
            <Button
              className="border-white/20 bg-white/10 text-sm text-white backdrop-blur-sm hover:bg-white/20 hover:text-white sm:text-base"
              variant="outline"
              onClick={() => router.back()}
            >
              <ArrowLeft className="mr-2 size-4" />
              <span className="hidden sm:inline">Back</span>
              <span className="sm:hidden">Back</span>
            </Button>
          </div>

          {/* Main Title Section */}
          <div className="relative space-y-3 sm:space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm sm:size-12">
                  <svg
                    className="size-5 text-white sm:size-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                    />
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                    Place New Order
                  </h1>
                  <p className="text-lg font-medium text-orange-100 sm:text-xl">
                    One-time delivery order
                  </p>
                </div>
              </div>
            </div>

            <p className="max-w-2xl text-base text-orange-100/90 sm:text-lg">
              Fill in the details below to place your order. Sellers will send
              offers that you can review and negotiate.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Order Details</CardTitle>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Product Selection */}
              <ProductSelection
                eggCategory={formData.eggCategory}
                productType={formData.productType}
                size={formData.size}
                subtype={formData.subtype}
                onEggCategoryChange={handleEggCategoryChange}
                onProductTypeChange={handleProductTypeChange}
                onSizeChange={(value) => updateFormData("size", value)}
                onSubtypeChange={(value) => updateFormData("subtype", value)}
              />

              {/* Quantity Selection */}
              <QuantitySelection
                minQuantity={minQuantity}
                productType={formData.productType}
                quantity={formData.quantity}
                size={formData.size}
                subtype={formData.subtype}
                onQuantityAdjust={adjustQuantity}
                onQuantityChange={(quantity) =>
                  updateFormData("quantity", quantity)
                }
              />

              {/* Weight Range Selection (for chicken only) */}
              <WeightRangeSelection
                productType={formData.productType}
                weightRange={formData.weightRange}
                onWeightRangeChange={(range) =>
                  updateFormData("weightRange", range)
                }
              />

              {/* Delivery Details */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="deliveryDate">Preferred Delivery Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !formData.deliveryDate && "text-muted-foreground"
                        )}
                      >
                        {/* using a calendar icon from lucide-react is optional here */}
                        {formData.deliveryDate ? (
                          formatDate(formData.deliveryDate)
                        ) : (
                          <span>Pick a date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        initialFocus
                        disabled={(date) => date < new Date()}
                        mode="single"
                        selected={formData.deliveryDate}
                        onSelect={(date) =>
                          updateFormData("deliveryDate", date)
                        }
                      />
                    </PopoverContent>
                  </Popover>

                  {/* Time Slot Selection */}
                  <TimeSlotSelection
                    deliveryTimeEnd={formData.deliveryTimeEnd}
                    deliveryTimeStart={formData.deliveryTimeStart}
                    isTimeSlotSelected={isTimeSlotSelected}
                    isTimeSlotValid={isTimeSlotValid}
                    onTimeEndChange={(value) =>
                      updateFormData("deliveryTimeEnd", value)
                    }
                    onTimeStartChange={(value) =>
                      updateFormData("deliveryTimeStart", value)
                    }
                  />
                </div>

                <DeliveryAddressInput
                  deliveryAddress={formData.deliveryAddress}
                  latitude={formData.latitude}
                  longitude={formData.longitude}
                  onAddressChange={(value) =>
                    updateFormData("deliveryAddress", value)
                  }
                  onCoordinatesChange={(lat, lng) => {
                    setFormData((prev) => ({
                      ...prev,
                      latitude: lat,
                      longitude: lng,
                    }))
                  }}
                  onCoordinatesReset={() => {
                    setFormData((prev) => ({
                      ...prev,
                      latitude: undefined,
                      longitude: undefined,
                    }))
                  }}
                />
              </div>

              {/* Transport Option */}
              <div className="space-y-2">
                <Label>Own Vehicle?</Label>
                <RadioGroup
                  className="grid grid-cols-2 gap-2"
                  value={formData.hasOwnVehicle}
                  onValueChange={(value) =>
                    updateFormData("hasOwnVehicle", value)
                  }
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem id="own-yes" value="yes" />
                    <Label htmlFor="own-yes">Yes</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem id="own-no" value="no" />
                    <Label htmlFor="own-no">No</Label>
                  </div>
                </RadioGroup>
              </div>

              <Separator />

              <OrderSummary
                quantityLabel={`${formData.quantity} ${unit}`}
                deliveryDateLabel={(() => {
                  if (!formData.deliveryDate) return "Not selected"
                  const dateStr = formatDate(formData.deliveryDate)
                  const start = formData.deliveryTimeStart
                  const end = formData.deliveryTimeEnd
                  if (start && end) {
                    return `${dateStr} • ${formatTimeRange(start, end, "PKT")}`
                  }
                  return dateStr
                })()}
                eggSizeLabel={
                  formData.productType === "EGG" && formData.size
                    ? EGG_SIZE_WEIGHTS[formData.size]
                    : undefined
                }
                productLabel={formatProductDisplay(
                  formData.productType,
                  formData.subtype,
                  formData.size
                )}
                weightRangeLabel={
                  formData.productType === "CHICKEN" && formData.weightRange
                    ? formData.weightRange
                    : undefined
                }
              />

              {/* Submit Button */}
              <Button
                className="w-full bg-gradient-to-br from-orange-600 via-orange-700 to-red-700 hover:from-orange-700 hover:via-red-700 hover:to-red-800"
                disabled={!isFormValid || isSubmitting}
                size="lg"
                onClick={handleSubmit}
              >
                {isSubmitting ? "Placing Order..." : "Place Order"}
              </Button>

              {!isFormValid && (
                <p className="text-sm text-destructive">
                  Please fill in all required fields and ensure quantity meets
                  minimum requirements.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
