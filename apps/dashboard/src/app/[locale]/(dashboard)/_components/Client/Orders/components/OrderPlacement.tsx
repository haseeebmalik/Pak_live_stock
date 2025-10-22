/* eslint-disable react/jsx-max-depth */
/* eslint-disable @typescript-eslint/no-unnecessary-condition */

"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@package/ui/form"
import { Label } from "@package/ui/label"
import { RadioGroup, RadioGroupItem } from "@package/ui/radio-group"
import { Separator } from "@package/ui/separator"
import { useToast } from "@package/ui/toast"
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
import { type OrderInput, orderSchema } from "@package/validations"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"

import type { TurnstileStatus } from "@/hooks/useTurnstile"
import type { $Enums } from "@package/db"

import { TurnstileWidget } from "@/components/Security/Turnstile/TurnstileWidget"
import { useAuth } from "@/hooks/useAuth"
import { formatDate, formatTimeRange } from "@/lib/buyerStatusAndDateUtils"
import { api } from "@/lib/trpc/react"
import { isTurnstileEnabled } from "@/lib/turnstile.client"

import { DeliveryDateAndTime } from "./DeliveryDateAndTime"
import { GoogleMapsLocation } from "./GoogleMapsLocation"
import { LocationSelector } from "./LocationSelector"
import { OrderHeader } from "./OrderHeader"
import { OrderSummary } from "./OrderSummary"
import { ProductSelection } from "./ProductSelection"
import { QuantitySelection } from "./QuantitySelection"
import { WeightRangeSelection } from "./WeightRangeSelection"

export function OrderPlacement() {
  const router = useRouter()
  const { toast } = useToast()
  const { user } = useAuth()

  // Turnstile state management
  const [turnstileStatus, setTurnstileStatus] =
    useState<TurnstileStatus>("idle")
  const [isVerifying, setIsVerifying] = useState(false)
  const executeTurnstile = useRef<() => void>()
  const enabled = isTurnstileEnabled()

  const form = useForm<OrderInput>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      productType: "CHICKEN",
      productSubType: "BROILER",
      weightRangeInKgPerUnit: undefined,
      quantity: "100", // Changed to string to match schema
      deliveryDate: undefined,
      deliveryTimeSlotStart: "",
      deliveryTimeSlotEnd: "",
      deliveryAddress: "",
      placeId: undefined,
      hasOwnVehicle: "no",
      eggCategory: undefined,
      deliveryProvince: "",
      deliveryDistrict: "",
      deliveryTehsil: "",
      buyerPhone: user?.phone || "",
    },
  })

  const watchedProductType = form.watch("productType")
  const watchedQuantity = form.watch("quantity")
  const watchedDeliveryDate = form.watch("deliveryDate")
  const watchedDeliveryTimeStart = form.watch("deliveryTimeSlotStart")
  const watchedDeliveryTimeEnd = form.watch("deliveryTimeSlotEnd")

  // Validate time slot duration (minimum 2 hours)
  const isTimeSlotValid = (() => {
    if (!watchedDeliveryTimeStart || !watchedDeliveryTimeEnd) return false

    // Parse time strings (handle both HH:MM and HH:MM:SS formats)
    const parseTime = (timeStr: string) => {
      const parts = timeStr.split(":")
      const hours = parseInt(parts[0], 10)
      const minutes = parseInt(parts[1], 10)
      return hours * 60 + minutes
    }

    const startMinutes = parseTime(watchedDeliveryTimeStart)
    const endMinutes = parseTime(watchedDeliveryTimeEnd)

    // Calculate difference in minutes
    let diffInMinutes = endMinutes - startMinutes

    // Handle case where end time is next day (crossing midnight)
    if (diffInMinutes <= 0) {
      diffInMinutes += 24 * 60 // Add 24 hours in minutes
    }

    // Must be at least 2 hours (120 minutes) and not the same time
    return diffInMinutes >= 120 && startMinutes !== endMinutes
  })()
  const watchedDeliveryAddress = form.watch("deliveryAddress")
  const watchedDeliveryProvince = form.watch("deliveryProvince")
  const watchedDeliveryDistrict = form.watch("deliveryDistrict")
  const watchedDeliveryTehsil = form.watch("deliveryTehsil")

  // tRPC mutation for creating order
  const createOrderMutation = api.order.createOrder.useMutation({
    onSuccess: () => {
      toast({
        variant: "success",
        title: "Order Placed Successfully!",
        description:
          "Your order has been placed. Sellers will start sending offers soon.",
      })
      // Navigate to orders page or show success state
      router.push("/orders")
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Failed to Place Order",
        description:
          error.message ||
          "An error occurred while placing your order. Please try again.",
      })
    },
  })

  const unit = getUnitFor(watchedProductType)

  // Function to scroll to first error field
  const scrollToFirstError = useCallback(() => {
    const firstErrorField = Object.keys(form.formState.errors)[0]
    if (firstErrorField) {
      setTimeout(() => {
        // Try multiple selectors to find the error field
        let errorElement = document.querySelector(`[name="${firstErrorField}"]`)

        // If not found, try to find by data attribute or form field
        if (!errorElement) {
          errorElement = document.querySelector(
            `[data-field="${firstErrorField}"]`
          )
        }

        // If still not found, try to find the form field container
        if (!errorElement) {
          errorElement = document.querySelector(
            `[data-name="${firstErrorField}"]`
          )
        }

        // If still not found, try to find by the field name in a form control
        if (!errorElement) {
          errorElement = document.querySelector(
            `input[name="${firstErrorField}"], select[name="${firstErrorField}"], textarea[name="${firstErrorField}"]`
          )
        }

        if (errorElement) {
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment -- scrollIntoView expects Element
          // @ts-ignore
          errorElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
          })
          // Focus the field for better UX
          if (errorElement instanceof HTMLElement) {
            errorElement.focus()
          }
        }
      }, 100)
    }
  }, [form.formState.errors])

  // Update phone number when user data loads
  useEffect(() => {
    if (user?.phone && !form.getValues("buyerPhone")) {
      form.setValue("buyerPhone", user.phone)
    }
  }, [user?.phone, form])

  // Handle scrolling to first error field when validation fails
  useEffect(() => {
    if (
      form.formState.isSubmitted &&
      Object.keys(form.formState.errors).length > 0
    ) {
      scrollToFirstError()
    }
  }, [form.formState.isSubmitted, form.formState.errors, scrollToFirstError])

  // Get minimum order quantities based on product type
  const getMinQuantity = (productType: $Enums.FarmType) => {
    switch (productType) {
      case "CHICKEN":
        return "100" // kg - return string to match schema
      case "EGG":
        return "100" // dozen - return string to match schema
      case "MILK":
        return "100" // liters - return string to match schema
      default:
        return "100"
    }
  }

  const minQuantity = getMinQuantity(watchedProductType)

  // Handle product type change
  const handleProductTypeChange = (value: $Enums.FarmType) => {
    const subtypes = getSubtypesFor(value)
    form.setValue("productType", value)
    form.setValue(
      "productSubType",
      value === "EGG" ? getEggSubtypesFor("TABLE_EGGS")[0] : subtypes[0]
    )
    form.setValue("eggSize", value === "EGG" ? "MEDIUM" : undefined)
    form.setValue("weightRangeInKgPerUnit", undefined)
    form.setValue("quantity", getMinQuantity(value))
    form.setValue("eggCategory", value === "EGG" ? "TABLE_EGGS" : undefined)
  }

  const handleEggCategoryChange = (value: EggCategory) => {
    const subtypes = getEggSubtypesFor(value)
    form.setValue("eggCategory", value)
    form.setValue("productSubType", subtypes[0])
  }

  // Handle quantity adjustment
  const adjustQuantity = (delta: number) => {
    const currentQuantity = parseInt(form.getValues("quantity"), 10)
    const minQuantityNum = parseInt(minQuantity, 10)
    const newQuantity = Math.max(minQuantityNum, currentQuantity + delta)
    form.setValue("quantity", newQuantity.toString())
  }

  // Handle form submission with Turnstile token
  const onSubmit = async (data: OrderInput, turnstileToken?: string) => {
    try {
      setIsVerifying(true)
      // Add Turnstile token to the data if provided
      const orderData = turnstileToken
        ? { ...data, "cf-turnstile-response": turnstileToken }
        : data

      // Call the tRPC mutation with the form data
      await createOrderMutation.mutateAsync(orderData)
    } catch (error) {
      // Error handling is done in the mutation's onError callback
      // console.log('Order creation failed:', error)
    } finally {
      setIsVerifying(false)
    }
  }

  // Handle form submission with error scrolling
  const handleFormSubmit = async (data: OrderInput) => {
    try {
      if (enabled) {
        // If Turnstile is enabled, trigger the widget
        executeTurnstile.current?.()
      } else {
        // If Turnstile is disabled, submit directly
        await onSubmit(data)
      }
    } catch (error) {
      // Error handling is now done in useEffect
      // console.error('Form submission error:', error)
    }
  }

  // Derived labels
  const submitLabel = (() => {
    if (isVerifying) return "Verifying..."
    if (createOrderMutation.isPending) return "Placing Order..."
    return "Place Order"
  })()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
      <div className="container mx-auto space-y-8 p-4">
        {/* Enhanced Header Section */}
        <OrderHeader onBack={() => router.back()} />

        <Form {...form}>
          <form
            className="space-y-6"
            onSubmit={form.handleSubmit(handleFormSubmit)}
          >
            <Card className="w-full">
              <CardHeader>
                <CardTitle>Order Details</CardTitle>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Product Selection */}
                <ProductSelection
                  control={form.control}
                  eggCategory={form.watch("eggCategory")}
                  productType={watchedProductType}
                  size={form.watch("eggSize")}
                  subtype={form.watch("productSubType")}
                  onEggCategoryChange={handleEggCategoryChange}
                  onProductTypeChange={handleProductTypeChange}
                  onSizeChange={(value: EggSize | undefined) =>
                    form.setValue("eggSize", value)
                  }
                  onSubtypeChange={(value: string) =>
                    form.setValue("productSubType", value)
                  }
                />

                {/* Quantity Selection */}
                <QuantitySelection
                  control={form.control}
                  minQuantity={minQuantity}
                  productType={watchedProductType}
                  quantity={watchedQuantity}
                  size={form.watch("eggSize")}
                  subtype={form.watch("productSubType")}
                  onQuantityAdjust={adjustQuantity}
                />

                {/* Weight Range Selection (for chicken only) */}
                <WeightRangeSelection
                  control={form.control}
                  productType={watchedProductType}
                  weightRange={form.watch("weightRangeInKgPerUnit")}
                  onWeightRangeChange={(
                    range: ChickenWeightRange | undefined
                  ) => form.setValue("weightRangeInKgPerUnit", range)}
                />

                {/* Delivery Details */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                  {/* Delivery Address Section - Left side, takes 2 columns on large screens */}
                  <div className="space-y-4 lg:col-span-2">
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold">
                        Delivery Address Details
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Select your province, district, and tehsil for better
                        delivery coordination.
                      </p>
                    </div>
                    <LocationSelector
                      control={form.control}
                      district={watchedDeliveryDistrict}
                      province={watchedDeliveryProvince}
                      tehsil={watchedDeliveryTehsil}
                      onDistrictChange={(value) =>
                        form.setValue("deliveryDistrict", value)
                      }
                      onProvinceChange={(value) =>
                        form.setValue("deliveryProvince", value)
                      }
                      onTehsilChange={(value) =>
                        form.setValue("deliveryTehsil", value)
                      }
                    />
                  </div>

                  {/* Delivery Date Section - Right side, takes 1 column on large screens */}
                  <DeliveryDateAndTime
                    control={form.control}
                    deliveryTimeEnd={watchedDeliveryTimeEnd}
                    deliveryTimeStart={watchedDeliveryTimeStart}
                    isTimeSlotValid={isTimeSlotValid}
                    onTimeEndChange={(value) =>
                      form.setValue("deliveryTimeSlotEnd", value)
                    }
                    onTimeStartChange={(value) =>
                      form.setValue("deliveryTimeSlotStart", value)
                    }
                  />
                </div>

                {/* Google Maps Location */}
                <GoogleMapsLocation
                  control={form.control}
                  deliveryAddress={watchedDeliveryAddress}
                  deliveryDistrict={watchedDeliveryDistrict}
                  deliveryProvince={watchedDeliveryProvince}
                  deliveryTehsil={watchedDeliveryTehsil}
                  onAddressChange={(value) =>
                    form.setValue("deliveryAddress", value)
                  }
                />

                {/* Transport Option */}
                <FormField
                  control={form.control}
                  name="hasOwnVehicle"
                  render={({ field }) => (
                    <FormItem data-field="hasOwnVehicle">
                      <FormLabel>Own Vehicle?</FormLabel>
                      <FormControl>
                        <RadioGroup
                          className="grid grid-cols-2 gap-2"
                          value={field.value}
                          onValueChange={field.onChange}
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
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Separator />

                <OrderSummary
                  deliveryAddress={watchedDeliveryAddress}
                  hasOwnVehicle={form.watch("hasOwnVehicle")}
                  isFormSubmitted={form.formState.isSubmitted}
                  phoneNumber={form.watch("buyerPhone")}
                  phoneNumberError={form.formState.errors.buyerPhone?.message}
                  quantityLabel={`${watchedQuantity} ${unit}`}
                  deliveryDateLabel={(() => {
                    if (!watchedDeliveryDate) return "Not selected"
                    const dateStr = formatDate(watchedDeliveryDate)
                    const start = watchedDeliveryTimeStart
                    const end = watchedDeliveryTimeEnd
                    if (start && end) {
                      return `${dateStr} • ${formatTimeRange(start, end)}`
                    }
                    return dateStr
                  })()}
                  eggSizeLabel={
                    watchedProductType === "EGG" && form.watch("eggSize")
                      ? EGG_SIZE_WEIGHTS[form.watch("eggSize")!]
                      : undefined
                  }
                  locationLabel={(() => {
                    if (
                      !watchedDeliveryProvince ||
                      !watchedDeliveryDistrict ||
                      !watchedDeliveryTehsil
                    ) {
                      return undefined
                    }
                    const provinceLabels: Record<string, string> = {
                      punjab: "Punjab",
                      sindh: "Sindh",
                      "khyber-pakhtunkhwa": "Khyber Pakhtunkhwa",
                      balochistan: "Balochistan",
                    }
                    const provinceLabel =
                      provinceLabels[watchedDeliveryProvince]
                    return `${watchedDeliveryTehsil}, ${watchedDeliveryDistrict}, ${provinceLabel}`
                  })()}
                  productLabel={formatProductDisplay(
                    watchedProductType,
                    form.watch("productSubType"),
                    form.watch("eggSize")
                  )}
                  weightRangeLabel={
                    watchedProductType === "CHICKEN" &&
                    form.watch("weightRangeInKgPerUnit")
                      ? form.watch("weightRangeInKgPerUnit")
                      : undefined
                  }
                />

                {/* Turnstile Widget */}
                {enabled && (
                  <TurnstileWidget
                    className="pt-1"
                    execute={executeTurnstile}
                    onStatusChange={setTurnstileStatus}
                    onToken={async (token) => {
                      const formData = form.getValues()
                      await onSubmit(formData, token)
                    }}
                  />
                )}

                {/* Submit Button */}
                <Button
                  className="w-full bg-orange-600 hover:bg-orange-700"
                  isLoading={createOrderMutation.isPending || isVerifying}
                  size="lg"
                  type="submit"
                  disabled={
                    form.formState.isSubmitting ||
                    createOrderMutation.isPending ||
                    isVerifying ||
                    (enabled &&
                      (turnstileStatus === "loading" ||
                        turnstileStatus === "error"))
                  }
                >
                  {submitLabel}
                </Button>
              </CardContent>
            </Card>
          </form>
        </Form>
      </div>
    </div>
  )
}
