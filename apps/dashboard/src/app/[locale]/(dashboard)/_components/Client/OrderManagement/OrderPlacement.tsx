"use client"

import { useRef, useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Calendar } from "@package/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
// import removed: Textarea was unused
import { Popover, PopoverContent, PopoverTrigger } from "@package/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Separator } from "@package/ui/separator"
import { cn } from "@package/utils"
import {
  EGG_SIZE_WEIGHTS,
  EGG_SIZES,
  type EggSize,
  FARM_PRODUCT_TYPES,
  formatCurrency,
  formatProductDisplay,
  getCurrentRate,
  getSubtypesFor,
  getUnitFor,
} from "@package/utils"
import { format } from "date-fns"
import { Minus, Plus } from "lucide-react"

import type { $Enums } from "@package/db"

import { AddressHelpCard } from "./components/AddressHelpCard"
import { LocationConfirmedBanner } from "./components/LocationConfirmedBanner"
import { OrderSummary } from "./components/OrderSummary"

type OrderFormData = {
  productType: $Enums.FarmType
  subtype: string
  size?: EggSize
  quantity: number
  deliveryDate: Date | undefined
  deliveryAddress: string
  latitude?: number
  longitude?: number
  placeId?: string
}

// Parse coordinates from various Google Maps URL formats
function parseGoogleMapsUrl(url: string): { lat: number; lng: number } | null {
  if (!url) return null

  // Format: @lat,lng,zoom
  const atMatch = url.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/)
  if (atMatch) {
    return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) }
  }

  // Format: q=lat,lng
  const qMatch = url.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/)
  if (qMatch) {
    return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) }
  }

  // Format: ll=lat,lng
  const llMatch = url.match(/[?&]ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/)
  if (llMatch) {
    return { lat: parseFloat(llMatch[1]), lng: parseFloat(llMatch[2]) }
  }

  return null
}

const initialFormData: OrderFormData = {
  productType: "CHICKEN",
  subtype: "BROILER",
  quantity: 100,
  deliveryDate: undefined,
  deliveryAddress: "",
  latitude: undefined,
  longitude: undefined,
  placeId: undefined,
}

export function OrderPlacement() {
  const [formData, setFormData] = useState<OrderFormData>(initialFormData)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const addressInputRef = useRef<HTMLInputElement | null>(null)

  const availableSubtypes = getSubtypesFor(formData.productType)
  const unit = getUnitFor(formData.productType)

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

  // Calculate estimated cost using current market rates
  const getEstimatedCost = () => {
    const currentRate = getCurrentRate(formData.productType, formData.subtype)
    return currentRate * formData.quantity
  }

  // Get current market rate for display
  const currentMarketRate = getCurrentRate(
    formData.productType,
    formData.subtype
  )

  const isFormValid =
    formData.quantity >= minQuantity &&
    formData.deliveryDate &&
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="productType">Product Type</Label>
            <Select
              value={formData.productType}
              onValueChange={handleProductTypeChange}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FARM_PRODUCT_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subtype">Subtype</Label>
            <Select
              value={formData.subtype}
              onValueChange={(value) => updateFormData("subtype", value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableSubtypes.map((subtype: string) => (
                  <SelectItem key={subtype} value={subtype}>
                    {subtype}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {formData.productType === "EGG" && (
            <div className="space-y-2">
              <Label htmlFor="size">Size</Label>
              <Select
                value={formData.size}
                onValueChange={(value) =>
                  updateFormData("size", value as EggSize)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select size" />
                </SelectTrigger>
                <SelectContent>
                  {EGG_SIZES.map((size) => (
                    <SelectItem key={size} value={size}>
                      {size} ({EGG_SIZE_WEIGHTS[size]})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        {/* Quantity Selection */}
        <div className="space-y-2">
          <Label htmlFor="quantity">
            Quantity ({unit})
            <Badge className="ml-2" variant="secondary">
              Min: {minQuantity} {unit}
            </Badge>
          </Label>
          <div className="flex items-center space-x-2">
            <Button
              disabled={formData.quantity <= minQuantity}
              size="icon"
              variant="outline"
              onClick={() => adjustQuantity(-50)}
            >
              <Minus className="size-4" />
            </Button>
            <Input
              className="text-center"
              min={minQuantity}
              type="number"
              value={formData.quantity}
              onChange={(e) =>
                updateFormData(
                  "quantity",
                  parseInt(e.target.value) || minQuantity
                )
              }
            />
            <Button
              size="icon"
              variant="outline"
              onClick={() => adjustQuantity(50)}
            >
              <Plus className="size-4" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            {formatProductDisplay(
              formData.productType,
              formData.subtype,
              formData.size
            )}
            {formData.productType === "EGG" &&
              formData.size &&
              ` (${EGG_SIZE_WEIGHTS[formData.size]})`}{" "}
            - {formData.quantity} {unit}
          </p>
        </div>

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
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium" htmlFor="deliveryAddress">
                Delivery Address
              </Label>
              <div className="relative">
                <Input
                  ref={addressInputRef}
                  placeholder="Paste Google Maps URL here..."
                  value={formData.deliveryAddress}
                  className={`h-12 pr-12 text-base ${
                    formData.deliveryAddress &&
                    !parseGoogleMapsUrl(formData.deliveryAddress)
                      ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                      : ""
                  }`}
                  onChange={(e) => {
                    const value = e.target.value
                    setFormData((prev) => ({ ...prev, deliveryAddress: value }))

                    // Only accept Google Maps URLs
                    const coords = parseGoogleMapsUrl(value)
                    if (coords) {
                      setFormData((prev) => ({
                        ...prev,
                        latitude: coords.lat,
                        longitude: coords.lng,
                        deliveryAddress: value,
                      }))
                    } else {
                      // Reset coordinates if not a valid maps URL
                      setFormData((prev) => ({
                        ...prev,
                        latitude: undefined,
                        longitude: undefined,
                      }))
                    }
                  }}
                />
                {formData.deliveryAddress &&
                  parseGoogleMapsUrl(formData.deliveryAddress) && (
                    <div
                      aria-hidden="true"
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                    >
                      <div className="rounded-full bg-green-100 p-1">
                        <svg
                          className="size-4 text-green-600"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          viewBox="0 0 24 24"
                        >
                          <path
                            d="M4.5 12.75l6 6 9-13.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    </div>
                  )}
              </div>

              {formData.deliveryAddress &&
                !parseGoogleMapsUrl(formData.deliveryAddress) && (
                  <p className="text-xs font-medium text-red-600">
                    ❌ Invalid URL. Only Google Maps URLs are accepted.
                  </p>
                )}

              <p className="text-xs font-medium text-amber-700">
                ⚠️ <strong>Important:</strong> Copy the URL from Google Maps and
                paste it above for precise delivery location.
              </p>
            </div>

            <AddressHelpCard />

            {typeof formData.latitude === "number" &&
              typeof formData.longitude === "number" && (
                <LocationConfirmedBanner
                  latitude={formData.latitude}
                  longitude={formData.longitude}
                />
              )}
          </div>
        </div>

        <Separator />

        <OrderSummary
          estimatedCostLabel={formatCurrency(getEstimatedCost())}
          marketRateLabel={`${formatCurrency(currentMarketRate)} per ${unit}`}
          quantityLabel={`${formData.quantity} ${unit}`}
          deliveryDateLabel={
            formData.deliveryDate
              ? format(formData.deliveryDate, "PPP")
              : "Not selected"
          }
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
