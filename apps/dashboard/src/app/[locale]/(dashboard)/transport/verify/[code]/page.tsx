/* eslint-disable no-nested-ternary, react/jsx-max-depth, react/no-unescaped-entities, max-lines*/
/* eslint-disable @typescript-eslint/no-unnecessary-condition */
"use client"

import { useEffect, useRef, useState } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@package/ui/alert-dialog"
import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { useToast } from "@package/ui/toast"
import { type FarmProductType, getUnitFor } from "@package/utils"
import {
  Building2,
  CheckCircle,
  Copy,
  Droplets,
  Hash,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Truck,
  User,
  Weight,
} from "lucide-react"

import { getOrCreateDeviceFingerprint } from "@/lib/deviceFingerprint"
import { api } from "@/lib/trpc/react"

const STORAGE_KEY = "transport_verification_code"

type OrderVerificationData = {
  orderId: string
  status: string
  hasOwnVehicle: boolean
  farmInfo: {
    name: string
    location: string
    province: string
    district: string
    tehsil: string
    ownerName: string
    ownerPhone: string
    ownerCountryCode: string
  } | null
  buyerPhone: string
  buyerCountryCode: string
  productType: FarmProductType
  productSubType: string | null
  weightRangeInKgPerUnit: string | null
  quantity: string
  deliveryLocation: string | null
  deliveryProvince: string
  deliveryDistrict: string
  deliveryTehsil: string
}

export default function TransportVerifyPage({
  params,
}: {
  params: { code: string }
}) {
  const { code: urlCode } = params
  const { toast } = useToast()
  const [orderData, setOrderData] = useState<OrderVerificationData | null>(null)
  const [deviceFingerprint, setDeviceFingerprint] = useState<string | null>(
    null
  )
  const [isLoading, setIsLoading] = useState(true)
  const [phoneCopied, setPhoneCopied] = useState(false)
  const [buyerArrived, setBuyerArrived] = useState(false)
  const [orderDelivered, setOrderDelivered] = useState(false)
  const [hasOwnVehicle, setHasOwnVehicle] = useState<boolean | null>(null)
  const [showArrivedConfirmation, setShowArrivedConfirmation] = useState(false)
  const [markArrivedSuccess, setMarkArrivedSuccess] = useState(false)
  const hasInitialized = useRef(false)

  // Verify new code (when URL code is different from localStorage)
  const verifyCode = api.transport.verifyCode.useMutation({
    onSuccess: (data) => {
      // Check if order is delivered - this is a valid success case
      if (data.status === "ORDER_DELIVERED") {
        setOrderDelivered(true)
        setHasOwnVehicle(data.hasOwnVehicle ?? null)
        // Clear localStorage when order is delivered
        if (typeof window !== "undefined") {
          localStorage.removeItem(STORAGE_KEY)
        }
        setIsLoading(false)
        // Don't show toast for delivered orders - just show celebration UI
        return
      }

      // TypeScript doesn't narrow the union type, so we need to assert
      // that this is the full order data type (not ORDER_DELIVERED)
      if ("productType" in data) {
        setOrderData({
          ...data,
          productType: data.productType as FarmProductType,
        })
      }
      // Check if buyer has already arrived based on order status
      if (data.status === "BUYER_ARRIVED") {
        setBuyerArrived(true)
        setMarkArrivedSuccess(true) // Ensure success state is set when status is BUYER_ARRIVED
      }
      // Update localStorage with new verified code
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, urlCode)
      }
      setIsLoading(false)
      toast({
        title: "Code verified",
        description: "Order details loaded successfully.",
      })
    },
    onError: (error) => {
      setIsLoading(false)
      // Clear invalid code from localStorage
      if (typeof window !== "undefined") {
        localStorage.removeItem(STORAGE_KEY)
      }
      toast({
        title: "Verification failed",
        description:
          error.message ||
          "Invalid or expired code, or code verified on different device",
        variant: "destructive",
      })
    },
  })

  // Initialize device fingerprint and verify code (handles both initial verification and subsequent access)
  useEffect(() => {
    // Prevent duplicate API calls on mount/refresh
    if (hasInitialized.current) {
      return
    }

    const initialize = async () => {
      if (typeof window === "undefined" || !urlCode || urlCode.length !== 6) {
        setIsLoading(false)
        return
      }

      // Mark as initialized to prevent duplicate calls
      hasInitialized.current = true

      try {
        // Generate or get device fingerprint
        const fingerprint = await getOrCreateDeviceFingerprint()
        setDeviceFingerprint(fingerprint)

        // Always use verifyCode - it handles both initial verification and subsequent access
        verifyCode.mutate({
          code: urlCode,
          deviceFingerprint: fingerprint,
        })
      } catch (error) {
        toast({
          title: "Device Error",
          description: "Unable to identify device. Please refresh the page.",
          variant: "destructive",
        })
        setIsLoading(false)
        // Reset on error so user can retry
        hasInitialized.current = false
      }
    }

    void initialize()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlCode])

  // Mark buyer as arrived at farm
  const markBuyerArrived = api.transport.markBuyerArrivedAtFarm.useMutation({
    onSuccess: () => {
      setBuyerArrived(true)
      setMarkArrivedSuccess(true) // Mark as successfully completed
      // Re-verify code to get updated order status
      if (deviceFingerprint && urlCode) {
        verifyCode.mutate({
          code: urlCode,
          deviceFingerprint,
        })
      }
      toast({
        title: "Success",
        description: "You have been marked as arrived at the farm.",
      })
    },
    onError: (error) => {
      setMarkArrivedSuccess(false) // Reset on error so user can retry
      toast({
        title: "Failed to mark as arrived",
        description:
          error.message || "Unable to mark as arrived. Please try again.",
        variant: "destructive",
      })
    },
  })

  // Handle marking buyer as arrived
  const handleMarkArrived = () => {
    if (!deviceFingerprint || !urlCode) {
      toast({
        title: "Error",
        description: "Device information is missing. Please refresh the page.",
        variant: "destructive",
      })
      return
    }

    markBuyerArrived.mutate({
      code: urlCode,
      deviceFingerprint,
    })
  }

  const handleShareLiveLocation = (
    phone: string,
    countryCode: string = "+92"
  ) => {
    // Remove country code if phone already starts with it
    let phoneNumber = phone
    if (phone.startsWith("+")) {
      phoneNumber = phone
    } else if (phone.startsWith(countryCode.replace("+", ""))) {
      // Phone already has country code without +
      phoneNumber = `+${phone}`
    } else {
      phoneNumber = `${countryCode}${phone}`
    }
    const phoneDigits = phoneNumber.replace(/[^0-9]/g, "")
    // Open WhatsApp chat without pre-filled message
    const whatsappUrl = `https://wa.me/${phoneDigits}`
    window.open(whatsappUrl, "_blank")
  }

  const handleOpenMaps = (location: string) => {
    window.open(location, "_blank")
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className="container mx-auto max-w-md space-y-6 p-4">
        <Card className="shadow-lg">
          <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardTitle className="flex items-center gap-3 text-2xl font-bold text-blue-900">
              <div className="rounded-full bg-blue-100 p-2">
                <Truck className="size-6 text-blue-600" />
              </div>
              Verifying Code...
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex items-center justify-center py-8">
              <div className="size-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
            </div>
            <p className="text-center text-sm text-muted-foreground">
              Please wait while we verify your code...
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Helper function to format phone number without duplicate country code
  const formatPhoneNumber = (
    phone: string,
    countryCode: string = "+92"
  ): string => {
    if (!phone) return ""

    // Remove all non-digit characters for processing
    const phoneDigits = phone.replace(/[^0-9]/g, "")
    const countryCodeDigits = countryCode.replace(/[^0-9]/g, "")

    // If phone already starts with country code, remove it
    if (phoneDigits.startsWith(countryCodeDigits)) {
      return `${countryCode} ${phoneDigits.slice(countryCodeDigits.length)}`
    }

    // If phone starts with +, use it as is
    if (phone.startsWith("+")) {
      return phone
    }

    // Otherwise, add country code
    return `${countryCode} ${phoneDigits}`
  }

  // Helper function to format address: tehsil, district, province with title case
  const formatAddress = (
    tehsil: string,
    district: string,
    province: string
  ): string => {
    const toTitleCase = (str: string): string => {
      if (!str) return ""
      return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
    }

    const formattedTehsil = toTitleCase(tehsil || "")
    const formattedDistrict = toTitleCase(district || "")
    const formattedProvince = toTitleCase(province || "")

    return `${formattedTehsil},${formattedDistrict},${formattedProvince}`
  }

  // Handle copying phone number to clipboard
  const handleCopyPhone = async (
    phone: string,
    countryCode: string = "+92"
  ) => {
    const formattedPhone = formatPhoneNumber(phone, countryCode)
    try {
      await navigator.clipboard.writeText(formattedPhone)
      setPhoneCopied(true)
      toast({
        title: "Phone number copied",
        description: "Seller phone number has been copied to clipboard.",
      })
      setTimeout(() => setPhoneCopied(false), 2000)
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Unable to copy phone number to clipboard.",
        variant: "destructive",
      })
    }
  }

  // Show order details when data is loaded
  if (orderData) {
    const farmInfo = orderData.farmInfo
    const hasOwnVehicle = orderData.hasOwnVehicle || false
    // Check if buyer has already arrived based on order status from API
    // Button should be disabled if: order status is BUYER_ARRIVED, local state says arrived, OR mutation succeeded
    const isBuyerArrived =
      orderData.status === "BUYER_ARRIVED" || buyerArrived || markArrivedSuccess

    return (
      <div className="container mx-auto max-w-4xl space-y-6 p-4">
        {/* Transport Instructions Header */}
        <Card className="border-l-4 border-l-green-500 shadow-lg">
          <CardHeader className="border-b bg-gradient-to-r from-green-50 to-emerald-50 py-4">
            <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-green-900">
              <div className="rounded-full bg-green-100 p-2">
                <Truck className="size-6 text-green-600" />
              </div>
              Transport Instructions
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-3">
              {hasOwnVehicle ? (
                <>
                  <p className="text-lg font-semibold text-green-800">
                    🚛 Start your journey to the Farm
                  </p>
                  <p className="text-sm text-green-700">
                    You are responsible for picking up the livestock from the
                    seller's farm. Follow the farm location details below and
                    contact the seller when you arrive.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-lg font-semibold text-green-800">
                    🏠 Start your journey to the Buyer
                  </p>
                  <p className="text-sm text-green-700">
                    You are responsible for delivering the livestock to the
                    buyer's location. Follow the delivery address details below.
                  </p>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Order ID */}
        <div className="space-y-2">
          <Label className="text-sm font-semibold text-muted-foreground">
            Order ID
          </Label>
          <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 font-mono text-lg font-bold">
            {orderData.orderId}
          </div>
        </div>

        {/* Arrived at Farm Button - Only show when buyer has own vehicle */}
        {hasOwnVehicle && (
          <Card className="border-l-4 border-l-orange-500 shadow-md">
            <CardContent className="p-6">
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Once arrived at farm location, press this button and call
                  seller to inform.
                </p>
                <AlertDialog
                  open={showArrivedConfirmation}
                  onOpenChange={setShowArrivedConfirmation}
                >
                  <AlertDialogTrigger asChild>
                    <Button
                      className="w-full bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-md hover:from-orange-700 hover:to-orange-600 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={
                        isBuyerArrived ||
                        markBuyerArrived.isPending ||
                        markArrivedSuccess
                      }
                    >
                      <Truck className="mr-2 size-4" />
                      {markBuyerArrived.isPending
                        ? "Marking as arrived..."
                        : isBuyerArrived
                          ? "Arrived at Farm ✓"
                          : "Arrived at Farm"}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md rounded-xl border-0 shadow-xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="flex items-center gap-2">
                        <Truck className="size-5 text-orange-600" />
                        Confirm Arrival at Farm
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you have reached the seller's farm
                        location? This action will notify the seller that you
                        have arrived and cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-lg">
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        className="rounded-lg bg-orange-600 hover:bg-orange-700"
                        onClick={handleMarkArrived}
                      >
                        Yes, I've Arrived
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Farm Information */}
        {farmInfo && (
          <Card className="border-l-4 border-l-blue-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
            <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-cyan-50 py-4">
              <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-blue-900">
                <div className="rounded-full bg-blue-100 p-2">
                  <Building2 className="size-6 text-blue-600" />
                </div>
                Farm Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Farm Name */}
                <div className="space-y-2 rounded-lg border border-blue-100 bg-blue-50/50 p-4">
                  <div className="flex items-center gap-2">
                    <Building2 className="size-4 text-blue-600" />
                    <Label className="text-xs font-semibold text-blue-700">
                      Farm Name
                    </Label>
                  </div>
                  <p className="font-semibold text-blue-900">{farmInfo.name}</p>
                </div>

                {/* Owner */}
                <div className="space-y-2 rounded-lg border border-cyan-100 bg-cyan-50/50 p-4">
                  <div className="flex items-center gap-2">
                    <User className="size-4 text-cyan-600" />
                    <Label className="text-xs font-semibold text-cyan-700">
                      Owner
                    </Label>
                  </div>
                  <p className="font-semibold text-cyan-900">
                    {farmInfo.ownerName}
                  </p>
                </div>

                {/* Phone */}
                <div className="space-y-2 rounded-lg border border-green-100 bg-green-50/50 p-4">
                  <div className="flex items-center gap-2">
                    <Phone className="size-4 text-green-600" />
                    <Label className="text-xs font-semibold text-green-700">
                      Phone
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-green-900">
                      {formatPhoneNumber(
                        farmInfo.ownerPhone,
                        farmInfo.ownerCountryCode || "+92"
                      )}
                    </p>
                    <Button
                      className="size-6 p-0 hover:bg-green-100"
                      size="sm"
                      title={phoneCopied ? "Copied!" : "Copy phone number"}
                      variant="ghost"
                      onClick={() =>
                        handleCopyPhone(
                          farmInfo.ownerPhone,
                          farmInfo.ownerCountryCode || "+92"
                        )
                      }
                    >
                      <Copy
                        className={`size-3 ${phoneCopied ? "text-green-600" : "text-green-700"}`}
                      />
                    </Button>
                  </div>
                </div>

                {/* Location */}
                <div className="space-y-2 rounded-lg border border-indigo-100 bg-indigo-50/50 p-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="size-4 text-indigo-600" />
                    <Label className="text-xs font-semibold text-indigo-700">
                      Location
                    </Label>
                  </div>
                  <p className="font-semibold text-indigo-900">
                    {formatAddress(
                      farmInfo.tehsil,
                      farmInfo.district,
                      farmInfo.province
                    )}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 space-y-3">
                {farmInfo.location && (
                  <Button
                    className="w-full border border-blue-200 bg-blue-100 text-blue-700 shadow-sm transition-all hover:border-blue-300 hover:bg-blue-200 hover:shadow-md"
                    onClick={() => handleOpenMaps(farmInfo.location)}
                  >
                    <MapPin className="mr-2 size-4" />
                    📍 Open Farm Location in Maps
                  </Button>
                )}

                {/* Share Live Location Button */}
                <Button
                  className="w-full border border-green-200 bg-green-100 text-green-700 shadow-sm transition-all hover:border-green-300 hover:bg-green-200 hover:shadow-md"
                  onClick={() =>
                    handleShareLiveLocation(
                      farmInfo.ownerPhone,
                      farmInfo.ownerCountryCode || "+92"
                    )
                  }
                >
                  <MessageCircle className="mr-2 size-4" />
                  Open WhatsApp Chat with Seller
                </Button>

                {/* Instructions */}
                <div className="mt-4 space-y-2 rounded-lg border border-green-200 bg-green-50/50 p-4">
                  <p className="text-xs font-semibold text-green-900">
                    How to share your live location:
                  </p>
                  <ol className="list-inside list-decimal space-y-1.5 text-xs text-green-800">
                    <li>
                      Click the button above to open WhatsApp chat with the
                      seller
                    </li>
                    <li>
                      Tap the <strong>attachment icon</strong> (📎) in the chat
                    </li>
                    <li>
                      Select <strong>"Location"</strong> from the menu
                    </li>
                    <li>
                      Choose <strong>"Share Live Location"</strong>
                    </li>
                    <li>
                      Select the duration (recommended: 8 hours based on the
                      distance.)
                    </li>
                    <li>
                      Tap <strong>"Send"</strong> to share your live location
                    </li>
                  </ol>
                  <p className="mt-2 text-xs text-green-700">
                    This allows the seller to track your delivery progress in
                    real-time.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Product Information */}
        <Card className="border-l-4 border-l-purple-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
          <CardHeader className="border-b bg-gradient-to-r from-purple-50 to-pink-50 py-4">
            <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-purple-900">
              <div className="rounded-full bg-purple-100 p-2">
                <Package className="size-6 text-purple-600" />
              </div>
              Product Information
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Product Type */}
              <div className="space-y-2 rounded-lg border border-purple-100 bg-purple-50/50 p-4">
                <div className="flex items-center gap-2">
                  <Droplets className="size-4 text-purple-600" />
                  <Label className="text-xs font-semibold text-purple-700">
                    Product Type
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-purple-100 px-3 py-1.5 font-semibold text-purple-800 hover:bg-purple-200">
                    {orderData.productType}
                  </Badge>
                </div>
              </div>

              {/* Sub Type */}
              {orderData.productSubType && (
                <div className="space-y-2 rounded-lg border border-indigo-100 bg-indigo-50/50 p-4">
                  <div className="flex items-center gap-2">
                    <Hash className="size-4 text-indigo-600" />
                    <Label className="text-xs font-semibold text-indigo-700">
                      Sub Type
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className="bg-indigo-100 px-3 py-1.5 font-semibold text-indigo-800 hover:bg-indigo-200">
                      {orderData.productSubType}
                    </Badge>
                  </div>
                </div>
              )}

              {/* Weight Range */}
              {orderData.weightRangeInKgPerUnit && (
                <div className="space-y-2 rounded-lg border border-orange-100 bg-orange-50/50 p-4">
                  <div className="flex items-center gap-2">
                    <Weight className="size-4 text-orange-600" />
                    <Label className="text-xs font-semibold text-orange-700">
                      Weight Range
                    </Label>
                  </div>
                  <p className="font-semibold text-orange-900">
                    {orderData.weightRangeInKgPerUnit}/chick
                  </p>
                </div>
              )}

              {/* Quantity */}
              <div className="space-y-2 rounded-lg border border-blue-100 bg-blue-50/50 p-4">
                <div className="flex items-center gap-2">
                  <Package className="size-4 text-blue-600" />
                  <Label className="text-xs font-semibold text-blue-700">
                    Quantity
                  </Label>
                </div>
                <p className="font-semibold text-blue-900">
                  {orderData.quantity} {getUnitFor(orderData.productType)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Delivery Information - Only show when buyer is NOT arranging transport */}
        {!hasOwnVehicle && (
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-muted-foreground">
              Delivery Address
            </Label>
            <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
              <p>
                {formatAddress(
                  orderData.deliveryTehsil,
                  orderData.deliveryDistrict,
                  orderData.deliveryProvince
                )}
              </p>
              {orderData.deliveryLocation && (
                <Button
                  className="mt-2"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const location = orderData.deliveryLocation
                    if (location) {
                      handleOpenMaps(location)
                    }
                  }}
                >
                  <MapPin className="mr-2 size-4" />
                  Open Delivery Location in Maps
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }

  // Show success message when order is delivered
  if (orderDelivered) {
    const celebrationText =
      hasOwnVehicle === true
        ? "Congratulations you picked up the order have a safe return home."
        : hasOwnVehicle === false
          ? "Congratulations you delivered the order have a safe return home."
          : "Congratulations! Order is delivered successfully."

    return (
      <div className="fixed inset-0 flex items-center justify-center overflow-hidden bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <div className="container mx-auto w-full max-w-2xl p-4">
          <Card className="overflow-hidden border-0 shadow-2xl">
            <div className="bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 p-3 sm:p-4 md:p-6">
              <div className="flex flex-col items-center justify-center space-y-3 text-center sm:space-y-4">
                {/* Celebration Icon */}
                <div className="relative">
                  <div className="absolute inset-0 animate-ping rounded-full bg-white opacity-20" />
                  <div className="relative flex size-14 items-center justify-center rounded-full bg-white shadow-xl sm:size-16 md:size-20">
                    <CheckCircle className="size-7 text-green-600 sm:size-8 md:size-10" />
                  </div>
                </div>

                {/* Success Title */}
                <div className="space-y-1">
                  <h1 className="px-2 text-xl font-bold text-white drop-shadow-lg sm:text-2xl md:text-3xl">
                    🎉 Order Delivered!
                  </h1>
                </div>
              </div>
            </div>

            <CardContent className="bg-white p-3 sm:p-4 md:p-6">
              <div className="space-y-3 text-center sm:space-y-4">
                {/* Celebration Message */}
                <div className="space-y-2 sm:space-y-3">
                  <p className="px-2 text-base font-semibold leading-relaxed text-gray-800 sm:text-lg md:text-xl">
                    {celebrationText}
                  </p>
                  <div className="flex items-center justify-center gap-2 px-4 text-green-600">
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-green-300 to-transparent" />
                    <span className="text-xs font-medium sm:text-sm">✨</span>
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-green-300 to-transparent" />
                  </div>
                  <p className="px-2 text-sm text-gray-600 sm:text-base">
                    Thanks for trusting us
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Show error state (invalid code, expired, etc.)
  return (
    <div className="container mx-auto max-w-md space-y-6 p-4">
      <Card className="border-l-4 border-l-red-500 shadow-lg">
        <CardHeader className="border-b bg-gradient-to-r from-red-50 to-rose-50">
          <CardTitle className="flex items-center gap-3 text-2xl font-bold text-red-900">
            <div className="rounded-full bg-red-100 p-2">
              <Truck className="size-6 text-red-600" />
            </div>
            Verification Failed
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            <p className="text-sm text-red-800">
              The verification code is invalid, expired, or has already been
              verified on a different device.
            </p>
            <p className="text-xs text-muted-foreground">
              Please contact the buyer for a new verification code.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
