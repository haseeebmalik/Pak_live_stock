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
import { Checkbox } from "@package/ui/checkbox"
import { Label } from "@package/ui/label"
import { useToast } from "@package/ui/toast"
import { type FarmProductType, getUnitFor } from "@package/utils"
import {
  Building2,
  Calendar,
  CheckCircle,
  Clock,
  Copy,
  DollarSign,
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
  totalAmount: string | null
  pricePerUnit: number | null
  deliveryDate: string
  deliveryTimeSlotStart: string
  deliveryTimeSlotEnd: string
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
  const [showDeliveredConfirmation, setShowDeliveredConfirmation] =
    useState(false)
  const [markArrivedSuccess, setMarkArrivedSuccess] = useState(false)
  const [locationShared, setLocationShared] = useState(false)
  const hasInitialized = useRef(false)

  // Verify new code (when URL code is different from localStorage)
  const verifyCode = api.transport.verifyCode.useMutation({
    onSuccess: (data) => {
      // Check if order is delivered - this is a valid success case
      if (data.status === "ORDER_DELIVERED") {
        setOrderDelivered(true)
        setHasOwnVehicle(data.hasOwnVehicle ?? null)
        // Clear orderData to prevent showing order details
        setOrderData(null)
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
        // Set hasOwnVehicle state from order data
        setHasOwnVehicle(data.hasOwnVehicle ?? false)
      }
      // Check if driver has already arrived based on order status
      if (data.status === "BUYER_ARRIVED" || data.status === "ORDER_ARRIVED") {
        setBuyerArrived(true)
        setMarkArrivedSuccess(true) // Ensure success state is set when status indicates arrival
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

  // Mark buyer as arrived at farm (for buyer-offered transport)
  const markBuyerArrived =
    api.transport.markBuyerDriverArrivedAtFarm.useMutation({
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

  // Mark seller's driver as arrived at buyer location (for seller-offered transport)
  const markSellerDriverArrived =
    api.transport.markSellerDriverArrivedAtBuyer.useMutation({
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
          description: "You have been marked as arrived at buyer location.",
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

  // Mark order as delivered by seller's driver (for seller-offered transport)
  const markOrderDelivered =
    api.transport.markOrderDeliveredBySellerDriver.useMutation({
      onSuccess: () => {
        // For seller transport (hasOwnVehicle = false), after marking as delivered,
        // verifyCode will return only minimal data (status and hasOwnVehicle)
        // and show congratulations card instead of order details
        if (deviceFingerprint && urlCode) {
          verifyCode.mutate({
            code: urlCode,
            deviceFingerprint,
          })
        }
        // Don't show toast here - the congratulations card will be shown instead
      },
      onError: (error) => {
        toast({
          title: "Failed to mark as delivered",
          description:
            error.message || "Unable to mark as delivered. Please try again.",
          variant: "destructive",
        })
      },
    })

  // Handle marking as arrived (works for both buyer and seller drivers)
  const handleMarkArrived = () => {
    if (!deviceFingerprint || !urlCode) {
      toast({
        title: "Error",
        description: "Device information is missing. Please refresh the page.",
        variant: "destructive",
      })
      return
    }

    // Use appropriate mutation based on transport type
    // hasOwnVehicle is set from orderData in verifyCode success handler
    const transportType = hasOwnVehicle ?? orderData?.hasOwnVehicle ?? false
    if (transportType) {
      markBuyerArrived.mutate({
        code: urlCode,
        deviceFingerprint,
      })
    } else {
      markSellerDriverArrived.mutate({
        code: urlCode,
        deviceFingerprint,
      })
    }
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
    // Check if driver has already arrived based on order status from API
    // For buyer's driver: status is BUYER_ARRIVED
    // For seller's driver: status is ORDER_ARRIVED
    const isDriverArrived =
      orderData.status === "BUYER_ARRIVED" ||
      orderData.status === "ORDER_ARRIVED" ||
      buyerArrived ||
      markArrivedSuccess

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

        {/* Order Arrived Card - Show when order status is ORDER_ARRIVED */}
        {orderData.status === "ORDER_ARRIVED" ? (
          <>
            <Card className="border-l-4 border-l-green-500 shadow-md">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="shrink-0 rounded-full bg-green-100 p-2">
                      <CheckCircle className="size-5 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="mb-1 text-sm font-semibold text-green-900">
                        Order Arrived
                      </h4>
                      <p className="mb-3 text-sm text-green-700">
                        {hasOwnVehicle
                          ? "You have successfully arrived at the farm. The seller will mark the order as delivered once the handover is complete."
                          : "You have successfully arrived at the buyer location. Once the handover is complete, mark the order as delivered."}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Mark as Delivered Button - Only show for seller's driver when hasOwnVehicle is false */}
            {!hasOwnVehicle && (
              <Card className="border-l-4 border-l-orange-500 shadow-md">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Once you have completed the handover with the buyer, mark
                      the order as delivered.
                    </p>
                    <AlertDialog
                      open={showDeliveredConfirmation}
                      onOpenChange={setShowDeliveredConfirmation}
                    >
                      <AlertDialogTrigger asChild>
                        <Button
                          className="w-full bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-md hover:from-orange-700 hover:to-orange-600 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                          disabled={
                            markOrderDelivered.isPending || orderDelivered
                          }
                        >
                          <CheckCircle className="mr-2 size-4" />
                          {markOrderDelivered.isPending
                            ? "Marking as delivered..."
                            : "Mark as Delivered"}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md rounded-xl border-0 shadow-xl">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="flex items-center gap-2">
                            <CheckCircle className="size-5 text-orange-600" />
                            Confirm Order Delivered
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you have completed the handover with
                            the buyer? This action will mark the order as
                            delivered and cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="rounded-lg">
                            Cancel
                          </AlertDialogCancel>
                          <AlertDialogAction
                            className="rounded-lg bg-orange-600 hover:bg-orange-700"
                            onClick={() => {
                              if (!deviceFingerprint || !urlCode) {
                                toast({
                                  title: "Error",
                                  description:
                                    "Device information is missing. Please refresh the page.",
                                  variant: "destructive",
                                })
                                return
                              }
                              markOrderDelivered.mutate({
                                code: urlCode,
                                deviceFingerprint,
                              })
                              setShowDeliveredConfirmation(false)
                            }}
                          >
                            Yes, Mark as Delivered
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        ) : (
          <>
            {/* Arrived at Farm Button - Only show when buyer has own vehicle and not yet arrived */}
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
                            isDriverArrived ||
                            markBuyerArrived.isPending ||
                            markArrivedSuccess
                          }
                        >
                          <Truck className="mr-2 size-4" />
                          {markBuyerArrived.isPending
                            ? "Marking as arrived..."
                            : isDriverArrived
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
                            location? This action will notify the seller that
                            you have arrived and cannot be undone.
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

            {/* Arrived at Buyer Location Button - Only show when seller is offering transport and not yet arrived */}
            {!hasOwnVehicle && (
              <Card className="border-l-4 border-l-orange-500 shadow-md">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Once arrived at buyer location, press this button and call
                      buyer to inform.
                    </p>
                    {/* Location Sharing Confirmation Checkbox */}
                    <div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50/80 p-3.5">
                      <Checkbox
                        checked={locationShared}
                        className="mt-0.5"
                        id="shared-location-buyer"
                        onCheckedChange={(checked) =>
                          setLocationShared(checked === true)
                        }
                      />
                      <Label
                        className="flex-1 cursor-pointer text-sm font-medium leading-relaxed text-green-900"
                        htmlFor="shared-location-buyer"
                      >
                        I already share my whatsapp location with the buyer
                      </Label>
                    </div>
                    <AlertDialog
                      open={showArrivedConfirmation}
                      onOpenChange={setShowArrivedConfirmation}
                    >
                      <AlertDialogTrigger asChild>
                        <Button
                          className="w-full bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-md hover:from-orange-700 hover:to-orange-600 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                          disabled={
                            isDriverArrived ||
                            markSellerDriverArrived.isPending ||
                            markArrivedSuccess ||
                            !locationShared
                          }
                        >
                          <Truck className="mr-2 size-4" />
                          {markSellerDriverArrived.isPending
                            ? "Marking as arrived..."
                            : isDriverArrived
                              ? "Arrived at Buyer Location ✓"
                              : "Arrived at Buyer Location"}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md rounded-xl border-0 shadow-xl">
                        <AlertDialogHeader>
                          <AlertDialogTitle className="flex items-center gap-2">
                            <Truck className="size-5 text-orange-600" />
                            Confirm Arrival at Buyer Location
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you have reached the buyer's delivery
                            location? This action will notify the buyer that you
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
          </>
        )}

        {/* Farm Information - Only show when buyer has own vehicle */}
        {hasOwnVehicle && farmInfo && (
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

        {/* Delivery Location Information - Only show when seller is offering transport */}
        {!hasOwnVehicle && (
          <Card className="border-l-4 border-l-blue-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
            <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-cyan-50 py-4">
              <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-blue-900">
                <div className="rounded-full bg-blue-100 p-2">
                  <MapPin className="size-6 text-blue-600" />
                </div>
                Delivery Location
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Buyer Phone */}
                <div className="space-y-2 rounded-lg border border-green-100 bg-green-50/50 p-4">
                  <div className="flex items-center gap-2">
                    <Phone className="size-4 text-green-600" />
                    <Label className="text-xs font-semibold text-green-700">
                      Buyer Phone
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-green-900">
                      {formatPhoneNumber(
                        orderData.buyerPhone,
                        orderData.buyerCountryCode || "+92"
                      )}
                    </p>
                    <Button
                      className="size-6 p-0 hover:bg-green-100"
                      size="sm"
                      title={phoneCopied ? "Copied!" : "Copy phone number"}
                      variant="ghost"
                      onClick={() =>
                        handleCopyPhone(
                          orderData.buyerPhone,
                          orderData.buyerCountryCode || "+92"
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
                      orderData.deliveryTehsil,
                      orderData.deliveryDistrict,
                      orderData.deliveryProvince
                    )}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 space-y-3">
                {orderData.deliveryLocation && (
                  <Button
                    className="w-full border border-blue-200 bg-blue-100 text-blue-700 shadow-sm transition-all hover:border-blue-300 hover:bg-blue-200 hover:shadow-md"
                    onClick={() => handleOpenMaps(orderData.deliveryLocation!)}
                  >
                    <MapPin className="mr-2 size-4" />
                    📍 Open Delivery Location in Maps
                  </Button>
                )}

                {/* Share Live Location Button */}
                <Button
                  className="w-full border border-green-200 bg-green-100 text-green-700 shadow-sm transition-all hover:border-green-300 hover:bg-green-200 hover:shadow-md"
                  onClick={() =>
                    handleShareLiveLocation(
                      orderData.buyerPhone,
                      orderData.buyerCountryCode || "+92"
                    )
                  }
                >
                  <MessageCircle className="mr-2 size-4" />
                  Open WhatsApp Chat with Buyer
                </Button>

                {/* Instructions */}
                <div className="mt-4 space-y-2 rounded-lg border border-green-200 bg-green-50/50 p-4">
                  <p className="text-xs font-semibold text-green-900">
                    How to share your live location:
                  </p>
                  <ol className="list-inside list-decimal space-y-1.5 text-xs text-green-800">
                    <li>
                      Click the button above to open WhatsApp chat with the
                      buyer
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
                    This allows the buyer to track your delivery progress in
                    real-time.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Product & Order Information */}
        <Card className="border-l-4 border-l-purple-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
          <CardHeader className="border-b bg-gradient-to-r from-purple-50 to-pink-50 py-4">
            <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-purple-900">
              <div className="rounded-full bg-purple-100 p-2">
                <Package className="size-6 text-purple-600" />
              </div>
              Product & Order Information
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

              {/* Price Per Unit */}
              {orderData.pricePerUnit && (
                <div className="space-y-2 rounded-lg border border-green-100 bg-green-50/50 p-4">
                  <div className="flex items-center gap-2">
                    <DollarSign className="size-4 text-green-600" />
                    <Label className="text-xs font-semibold text-green-700">
                      Price Per Unit
                    </Label>
                  </div>
                  <p className="font-semibold text-green-900">
                    PKR {orderData.pricePerUnit.toLocaleString()}
                  </p>
                </div>
              )}

              {/* Total Amount */}
              {orderData.totalAmount && (
                <div className="space-y-2 rounded-lg border border-emerald-100 bg-emerald-50/50 p-4">
                  <div className="flex items-center gap-2">
                    <DollarSign className="size-4 text-emerald-600" />
                    <Label className="text-xs font-semibold text-emerald-700">
                      Total Amount
                    </Label>
                  </div>
                  <p className="font-semibold text-emerald-900">
                    PKR {parseFloat(orderData.totalAmount).toLocaleString()}
                  </p>
                </div>
              )}

              {/* Delivery Date */}
              <div className="space-y-2 rounded-lg border border-pink-100 bg-pink-50/50 p-4">
                <div className="flex items-center gap-2">
                  <Calendar className="size-4 text-pink-600" />
                  <Label className="text-xs font-semibold text-pink-700">
                    Delivery Date
                  </Label>
                </div>
                <p className="font-semibold text-pink-900">
                  {new Date(orderData.deliveryDate).toLocaleDateString(
                    "en-US",
                    {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    }
                  )}
                </p>
              </div>

              {/* Delivery Time Slot */}
              <div className="space-y-2 rounded-lg border border-cyan-100 bg-cyan-50/50 p-4">
                <div className="flex items-center gap-2">
                  <Clock className="size-4 text-cyan-600" />
                  <Label className="text-xs font-semibold text-cyan-700">
                    Delivery Time
                  </Label>
                </div>
                <p className="font-semibold text-cyan-900">
                  {(() => {
                    // Format time to 12-hour with AM/PM if not already formatted
                    const formatTime = (time: string) => {
                      // Check if already has AM/PM
                      if (
                        time.toUpperCase().includes("AM") ||
                        time.toUpperCase().includes("PM")
                      ) {
                        return time
                      }
                      // Convert 24-hour to 12-hour format
                      const match = time.match(/^(\d{1,2}):(\d{2})$/)
                      if (!match) return time
                      const hours = parseInt(match[1] || "0", 10)
                      const minutes = match[2] || "00"
                      const ampm = hours >= 12 ? "PM" : "AM"
                      const displayHours = hours % 12 || 12
                      const paddedHours = String(displayHours).padStart(2, "0")
                      return `${paddedHours}:${minutes} ${ampm}`
                    }
                    return `${formatTime(orderData.deliveryTimeSlotStart)} - ${formatTime(orderData.deliveryTimeSlotEnd)}`
                  })()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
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
              Please contact the seller or buyer for a new verification code.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
