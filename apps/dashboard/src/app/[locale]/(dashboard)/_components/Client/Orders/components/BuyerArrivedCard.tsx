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
import { useToast } from "@package/ui/toast"
import { CheckCircle, Clock, MessageCircle } from "lucide-react"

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
}: BuyerArrivedCardProps) {
  const { toast } = useToast()
  const [showArrivedConfirmation, setShowArrivedConfirmation] = useState(false)
  const [markArrivedSuccess, setMarkArrivedSuccess] = useState(false)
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
    <div className="rounded-lg border-2 border-orange-200 p-4 shadow-md">
      <div className="flex flex-col items-center gap-3 text-center md:flex-row md:items-start md:text-left">
        <div className="shrink-0 rounded-full bg-orange-100 p-2">
          <CheckCircle className="size-5 text-orange-600" />
        </div>
        <div className="flex-1">
          <h4 className="mb-1 text-sm font-semibold text-orange-600">
            Mark Order as Arrived
          </h4>
          <p className="mb-3 text-sm text-orange-700">
            Once you have arrived at the farm location, click the button below
            to mark the order as arrived.
          </p>

          {/* Share Live Location Button */}
          {sellerPhone && (
            <div className="mb-4">
              <Button
                className="w-full border border-green-200 bg-green-100 text-green-700 shadow-sm transition-all hover:border-green-300 hover:bg-green-200 hover:shadow-md md:w-auto"
                size="sm"
                onClick={handleShareLiveLocation}
              >
                <MessageCircle className="mr-2 size-4" />
                Open WhatsApp Chat with Seller
              </Button>
            </div>
          )}

          {/* Instructions for sharing location */}
          {sellerPhone && (
            <div className="mb-4 space-y-2 rounded-lg border border-green-200 bg-green-50/50 p-3 text-xs text-green-800">
              <p className="font-semibold text-green-900">
                How to share your live location:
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
                This allows the seller to track your delivery progress in
                real-time.
              </p>
            </div>
          )}

          {/* Arrived at Farm Button */}
          <div className="mb-4 flex justify-center md:justify-start">
            <AlertDialog
              open={showArrivedConfirmation}
              onOpenChange={setShowArrivedConfirmation}
            >
              <AlertDialogTrigger asChild>
                <Button
                  className="w-full bg-orange-600 text-white shadow-md hover:bg-orange-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 md:w-auto md:px-8"
                  size="sm"
                  disabled={
                    isBuyerArrived ||
                    markBuyerArrived.isPending ||
                    markArrivedSuccess
                  }
                >
                  {markBuyerArrived.isPending ? (
                    <>
                      <Clock className="mr-2 size-4 animate-spin text-white" />
                      Marking as Arrived...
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
                    <CheckCircle className="size-5 text-orange-600" />
                    Confirm Arrival at Farm
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you have reached the seller's farm location?
                    This action will notify the seller that you have arrived and
                    cannot be undone.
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
        </div>
      </div>
    </div>
  )
}
