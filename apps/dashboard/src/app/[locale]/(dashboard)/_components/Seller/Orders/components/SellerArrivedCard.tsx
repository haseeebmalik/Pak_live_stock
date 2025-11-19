/* eslint-disable react/no-unescaped-entities */
/* eslint-disable react/jsx-max-depth */
"use client"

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
import { CheckCircle, Clock } from "lucide-react"

import { ShareLiveLocationGuide } from "./ShareLiveLocationGuide"

type SellerArrivedCardProps = {
  isMarkingArrived: boolean
  showArrivedConfirmation: boolean
  buyerPhone?: string
  onOpenChange: (open: boolean) => void
  onMarkArrived: () => void
}

export function SellerArrivedCard({
  isMarkingArrived,
  showArrivedConfirmation,
  buyerPhone,
  onOpenChange,
  onMarkArrived,
}: SellerArrivedCardProps) {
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
            Once you have arrived at the buyer location, click the button below
            to mark the order as arrived.
          </p>

          <div className="mb-4 flex justify-center md:justify-start">
            <AlertDialog
              open={showArrivedConfirmation}
              onOpenChange={onOpenChange}
            >
              <AlertDialogTrigger asChild>
                <Button
                  className="w-full bg-orange-600 text-white shadow-md hover:bg-orange-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 md:w-auto md:px-8"
                  disabled={isMarkingArrived}
                  size="sm"
                >
                  {isMarkingArrived ? (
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
                    Confirm Arrival at Buyer Location
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you have arrived at the buyer's delivery
                    location? This action will notify the buyer that you have
                    arrived and cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-lg">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    className="rounded-lg bg-orange-600 hover:bg-orange-700"
                    onClick={onMarkArrived}
                  >
                    Yes, I've Arrived
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
          {buyerPhone && (
            <div className="mb-4">
              <ShareLiveLocationGuide
                description="Share your WhatsApp live location so the buyer can track you on the way and be ready for unloading."
                phone={buyerPhone}
                title="Share your live location before marking as arrived"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
