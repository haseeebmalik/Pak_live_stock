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
  EGG_SIZE_WEIGHTS,
  type EggSize,
  formatProductDisplay,
  getSubtypesFor,
  getUnitFor,
} from "@package/utils"
import { format } from "date-fns"

import type { $Enums } from "@package/db"

import { DeliveryAddressInput } from "./DeliveryAddressInput"
import { OrderSummary } from "./OrderSummary"
import { ProductSelection } from "./ProductSelection"
import { QuantitySelection } from "./QuantitySelection"
import { TimeSlotSelection } from "./TimeSlotSelection"

type OrderFormData = {
  productType: $Enums.FarmType
  subtype: string
  size?: EggSize
  quantity: number
  deliveryDate: Date | undefined
  deliveryTimeStart?: string // "HH:mm" 24h format
  deliveryTimeEnd?: string // "HH:mm" 24h format
  deliveryAddress: string
  latitude?: number
  longitude?: number
  placeId?: string
  hasOwnVehicle: string
}

const initialFormData: OrderFormData = {
  productType: "CHICKEN",
  subtype: "BROILER",
  quantity: 100,
  deliveryDate: undefined,
  deliveryTimeStart: undefined,
  deliveryTimeEnd: undefined,
  deliveryAddress: "",
  latitude: undefined,
  longitude: undefined,
  placeId: undefined,
  hasOwnVehicle: "no",
}

export function OrderPlacement() {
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
      subtype: subtypes[0],
      size: value === "EGG" ? "MEDIUM" : undefined,
      quantity: getMinQuantity(value),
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
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Place New Order</CardTitle>
        <p className="text-sm text-muted-foreground">
          Fill in the details below to place your order. Sellers will send
          offers that you can review and negotiate.
        </p>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Product Selection */}
        <ProductSelection
          productType={formData.productType}
          size={formData.size}
          subtype={formData.subtype}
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
          onQuantityChange={(quantity) => updateFormData("quantity", quantity)}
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
                    format(formData.deliveryDate, "PPP")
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
                  onSelect={(date) => updateFormData("deliveryDate", date)}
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
            onValueChange={(value) => updateFormData("hasOwnVehicle", value)}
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
            const dateStr = format(formData.deliveryDate, "PPP")
            const start = formData.deliveryTimeStart
            const end = formData.deliveryTimeEnd
            if (start && end) {
              const fmt = (v: string) => {
                const [h, m] = v.split(":").map((n) => parseInt(n, 10))
                const hour12 = ((h + 11) % 12) + 1
                const ampm = h < 12 ? "AM" : "PM"
                return `${hour12}:${String(m).padStart(2, "0")} ${ampm}`
              }
              return `${dateStr} • ${fmt(start)}–${fmt(end)} PKT`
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
        />

        {/* Submit Button */}
        <Button
          className="w-full"
          disabled={!isFormValid || isSubmitting}
          size="lg"
          onClick={handleSubmit}
        >
          {isSubmitting ? "Placing Order..." : "Place Order"}
        </Button>

        {!isFormValid && (
          <p className="text-sm text-destructive">
            Please fill in all required fields and ensure quantity meets minimum
            requirements.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
