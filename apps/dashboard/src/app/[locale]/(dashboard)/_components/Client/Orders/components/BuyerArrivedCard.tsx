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
import { Card, CardContent } from "@package/ui/card"
import { useToast } from "@package/ui/toast"
import { MessageCircle, Truck } from "lucide-react"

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
    <Card className="border-l-4 border-l-orange-500 shadow-md">
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Instructions */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-900">Instructions:</p>
            <ol className="ml-2 list-inside list-decimal space-y-2 text-sm text-muted-foreground">
              <li>
                Share your live location with the seller through WhatsApp so he
                become ready to receive you
              </li>
              <li>
                When you arrive at the farm location, click the "Arrived at
                Farm" button below and then call the seller to inform them
              </li>
            </ol>
          </div>

          {/* Share Live Location Button */}
          {sellerPhone && (
            <Button
              className="w-full border border-green-200 bg-green-100 text-green-700 shadow-sm transition-all hover:border-green-300 hover:bg-green-200 hover:shadow-md"
              onClick={handleShareLiveLocation}
            >
              <MessageCircle className="mr-2 size-4" />
              Open WhatsApp Chat with Seller
            </Button>
          )}

          {/* Instructions for sharing location */}
          {sellerPhone && (
            <div className="space-y-2 rounded-lg border border-green-200 bg-green-50/50 p-4">
              <p className="text-xs font-semibold text-green-900">
                How to share your live location:
              </p>
              <ol className="list-inside list-decimal space-y-1.5 text-xs text-green-800">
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
              <p className="mt-2 text-xs text-green-700">
                This allows the seller to track your delivery progress in
                real-time.
              </p>
            </div>
          )}

          {/* Arrived at Farm Button */}
          <div>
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
      </CardContent>
    </Card>
  )
}
