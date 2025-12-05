/* eslint-disable no-nested-ternary, react/jsx-max-depth, react/no-unescaped-entities */
"use client"

import { useEffect, useState } from "react"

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
import { Button } from "@package/ui/button"
import { Checkbox } from "@package/ui/checkbox"
import { Label } from "@package/ui/label"
import { useToast } from "@package/ui/toast"
import {
  AlertCircle,
  CheckCircle,
  Clock,
  MessageCircle,
  Navigation,
} from "lucide-react"

import { api } from "@/lib/trpc/react"

type BuyerArrivedCardProps = {
  orderId: string
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  orderStatus: string
  isBuyerArrived: boolean
  sellerPhone?: string
  sellerCountryCode?: string
  sellerLocation?: string
  farmLocation?: string
}

export function BuyerArrivedCard({
  orderId,
  driverName,
  driverPhone,
  vehicleNumber,
  orderStatus,
  isBuyerArrived,
  sellerPhone,
  sellerCountryCode = "+92",
  sellerLocation,
  farmLocation,
}: BuyerArrivedCardProps) {
  const { toast } = useToast()
  const [showArrivedConfirmation, setShowArrivedConfirmation] = useState(false)
  const [markArrivedSuccess, setMarkArrivedSuccess] = useState(false)
  const [hasSharedLocation, setHasSharedLocation] = useState(false)
  const utils = api.useUtils()

  const markBuyerArrived = api.buyer.markBuyerArrivedAtFarm.useMutation({
    onSuccess: () => {
      setMarkArrivedSuccess(true) // Mark as successfully completed
      toast({
        title: "Success",
        description: "You have been marked as arrived at the farm.",
      })
      // Refetch order details to update status
      void utils.buyer.getOrderDetail.invalidate({ orderId })
      setShowArrivedConfirmation(false)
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

  // Sync markArrivedSuccess state when isBuyerArrived prop changes (from API refetch)
  useEffect(() => {
    if (isBuyerArrived) {
      setMarkArrivedSuccess(true)
    }
  }, [isBuyerArrived])

  const handleMarkArrived = () => {
    markBuyerArrived.mutate({ orderId })
  }

  const handleShareLiveLocation = () => {
    if (!sellerPhone) return
    // Remove country code if phone already starts with it
    let phoneNumber = sellerPhone
    if (sellerPhone.startsWith("+")) {
      phoneNumber = sellerPhone
    } else if (sellerPhone.startsWith(sellerCountryCode.replace("+", ""))) {
      // Phone already has country code without +
      phoneNumber = `+${sellerPhone}`
    } else {
      phoneNumber = `${sellerCountryCode}${sellerPhone}`
    }
    const phoneDigits = phoneNumber.replace(/[^0-9]/g, "")
    // Open WhatsApp chat without pre-filled message
    const whatsappUrl = `https://wa.me/${phoneDigits}`
    window.open(whatsappUrl, "_blank")
  }

  // Hide card if order is delivered
  if (orderStatus === "ORDER_DELIVERED") {
    return null
  }

  // Only show if buyer has started ride (has vehicle info) and hasn't arrived yet or just arrived
  if (!driverName || !driverPhone || !vehicleNumber) {
    return null
  }

  return (
    <div className="rounded-lg border-2 border-green-200 p-5 shadow-md">
      <div className="flex flex-col gap-4">
        {/* Header Section - Centered */}
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 rounded-full bg-green-100 p-2.5 shadow-sm">
            <CheckCircle className="size-6 text-green-600" />
          </div>
          <h4 className="mb-2 text-base font-semibold text-green-800">
            Mark Order as Arrived
          </h4>
          <p className="text-sm text-green-700">
            Once you have arrived at the farm location, click the button below
            to mark the order as arrived.
          </p>
        </div>

        {/* Important Notice */}
        {sellerPhone && (
          <div className="flex items-start gap-2.5 rounded-lg border-2 border-amber-300 bg-amber-50/90 p-3.5">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-600" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-amber-900">
                Important: Share Location Before Starting
              </p>
              <p className="mt-1 text-xs text-amber-800">
                Please share your WhatsApp live location with the seller{" "}
                <strong>before you start your journey</strong> toward the farm.
                This allows the seller to track your progress and ensures a
                smooth delivery process.
              </p>
            </div>
          </div>
        )}

        {/* Action Buttons Section */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* View on Maps Button */}
          {(sellerLocation || farmLocation) && (
            <Button
              className="w-full border-2 border-blue-300 bg-white text-blue-700 shadow-sm transition-all hover:border-blue-400 hover:bg-blue-50 hover:shadow-md sm:w-auto sm:max-w-xs sm:flex-1"
              size="sm"
              variant="outline"
              onClick={() => {
                const url = sellerLocation || farmLocation
                if (url) window.open(url, "_blank")
              }}
            >
              <Navigation className="mr-2 size-4" />
              View Farm Location
            </Button>
          )}

          {/* Share Live Location Button */}
          {sellerPhone && (
            <Button
              className="w-full border-2 border-green-300 bg-white text-green-700 shadow-sm transition-all hover:border-green-400 hover:bg-green-50 hover:shadow-md sm:w-auto sm:max-w-xs sm:flex-1"
              size="sm"
              variant="outline"
              onClick={handleShareLiveLocation}
            >
              <MessageCircle className="mr-2 size-4" />
              Open WhatsApp Chat
            </Button>
          )}

          {/* Arrived at Farm Button */}
          <AlertDialog
            open={showArrivedConfirmation}
            onOpenChange={setShowArrivedConfirmation}
          >
            <AlertDialogTrigger asChild>
              <Button
                className="w-full bg-orange-600 text-white shadow-md transition-all hover:bg-orange-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:max-w-xs sm:flex-1 sm:px-8"
                size="sm"
                disabled={
                  isBuyerArrived ||
                  markBuyerArrived.isPending ||
                  markArrivedSuccess ||
                  !!(sellerPhone && !hasSharedLocation)
                }
              >
                {markBuyerArrived.isPending ? (
                  <>
                    <Clock className="mr-2 size-4 animate-spin text-white" />
                    Marking as Arrived...
                  </>
                ) : markArrivedSuccess ? (
                  <>
                    <CheckCircle className="mr-2 size-4" />
                    Arrived Successfully
                  </>
                ) : (
                  <>
                    <CheckCircle className="mr-2 size-4" />
                    Mark as Arrived
                  </>
                )}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md rounded-xl border-0 shadow-xl">
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <CheckCircle className="size-5 text-green-600" />
                  Confirm Arrival at Farm
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you have reached the seller's farm location? This
                  action will notify the seller that you have arrived and cannot
                  be undone.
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

        {/* Location Sharing Confirmation Checkbox */}
        {sellerPhone && (
          <div className="mt-2 flex items-start gap-3 rounded-lg border border-green-200 bg-green-50/80 p-3.5">
            <Checkbox
              checked={hasSharedLocation}
              className="mt-0.5"
              id="shared-location"
              onCheckedChange={(checked) =>
                setHasSharedLocation(checked === true)
              }
            />
            <Label
              className="flex-1 cursor-pointer text-sm font-medium leading-relaxed text-green-900"
              htmlFor="shared-location"
            >
              I confirm that I have shared my live location with the seller via
              WhatsApp.{" "}
              <span className="font-normal text-green-700">
                (This is required before marking as arrived)
              </span>
            </Label>
          </div>
        )}

        {/* Instructions for sharing location */}
        {sellerPhone && (
          <div className="mt-2 space-y-2 rounded-lg border border-green-200 bg-green-50/80 p-3.5 text-xs text-green-800">
            <p className="font-semibold text-green-900">
              How to share your live location (do this before starting your
              journey):
            </p>
            <ol className="list-inside list-decimal space-y-1.5">
              <li>
                Click the button above to open WhatsApp chat with the seller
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
            <p className="mt-2 text-green-700">
              <strong>Remember:</strong> Share your location{" "}
              <strong>before starting</strong> toward the farm. This allows the
              seller to track your delivery progress in real-time from the
              beginning of your journey.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
