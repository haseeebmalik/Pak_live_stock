/* eslint-disable no-nested-ternary, import/order, react/jsx-max-depth, react/no-unescaped-entities */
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
import {
  AlertCircle,
  CheckCircle,
  Clock,
  Copy,
  MessageCircle,
  Navigation,
} from "lucide-react"

import { api } from "@/lib/trpc/react"
import { useTranslation } from "react-i18next"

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
  const { t } = useTranslation("orderDetail")
  const [showArrivedConfirmation, setShowArrivedConfirmation] = useState(false)
  const [markArrivedSuccess, setMarkArrivedSuccess] = useState(false)
  const utils = api.useUtils()

  const markBuyerArrived = api.buyer.markBuyerArrivedAtFarm.useMutation({
    onSuccess: () => {
      setMarkArrivedSuccess(true) // Mark as successfully completed
      toast({
        title: t("toast.arrived"),
      })
      // Refetch order details to update status
      void utils.buyer.getOrderDetail.invalidate({ orderId })
      setShowArrivedConfirmation(false)
    },
    onError: (error) => {
      setMarkArrivedSuccess(false) // Reset on error so user can retry
      toast({
        title: t("toast.failedToMarkArrived"),
        description: error.message || t("toast.failedToMarkArrivedDescription"),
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

  const getWhatsAppPhoneNumber = () => {
    if (!sellerPhone) return ""
    let phoneNumber = sellerPhone
    if (sellerPhone.startsWith("+")) {
      phoneNumber = sellerPhone
    } else if (sellerPhone.startsWith(sellerCountryCode.replace("+", ""))) {
      phoneNumber = `+${sellerPhone}`
    } else {
      phoneNumber = `${sellerCountryCode}${sellerPhone}`
    }
    return phoneNumber.replace(/[^0-9+]/g, "")
  }

  const handleShareLiveLocation = () => {
    const phoneDigits = getWhatsAppPhoneNumber().replace(/\D/g, "")
    if (!phoneDigits) return
    const whatsappUrl = `https://wa.me/${phoneDigits}`
    window.open(whatsappUrl, "_blank")
  }

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast({
        title: t("buyerArrivedCard.copiedToClipboard"),
        description: label,
      })
    } catch {
      toast({
        title: t("buyerArrivedCard.copyFailed"),
        variant: "destructive",
      })
    }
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
            {t("buyerArrivedCard.title")}
          </h4>
          <p className="text-sm text-green-700">
            {t("buyerArrivedCard.description")}
          </p>
        </div>

        {/* Important Notice */}
        {sellerPhone && (
          <div className="flex items-start gap-2.5 rounded-lg border-2 border-amber-300 bg-amber-50/90 p-3.5">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-600" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-amber-900">
                {t("buyerArrivedCard.importantTitle")}
              </p>
              <p className="mt-1 text-xs text-amber-800">
                {t("buyerArrivedCard.importantDescription")}
              </p>
            </div>
          </div>
        )}

        {/* Action Buttons Section */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* View on Maps Button */}
          {(sellerLocation || farmLocation) && (
            <div className="flex w-full items-center gap-2 sm:w-auto sm:max-w-xs sm:flex-1">
              <Button
                className="min-w-0 flex-1 border-2 border-blue-300 bg-white text-blue-700 shadow-sm transition-all hover:border-blue-400 hover:bg-blue-50 hover:shadow-md"
                size="sm"
                variant="outline"
                onClick={() => {
                  const url = sellerLocation || farmLocation
                  if (url) window.open(url, "_blank")
                }}
              >
                <Navigation className="mr-2 size-4" />
                {t("buyerArrivedCard.viewFarmLocation")}
              </Button>
              <Button
                aria-label={t("buyerArrivedCard.copyMapsUrl")}
                className="size-9 shrink-0 border-2 border-blue-300 bg-white p-0 text-blue-700 shadow-sm hover:border-blue-400 hover:bg-blue-50"
                size="icon"
                variant="outline"
                onClick={() => {
                  const url = sellerLocation || farmLocation
                  if (url)
                    void handleCopy(url, t("buyerArrivedCard.viewFarmLocation"))
                }}
              >
                <Copy className="size-4" />
              </Button>
            </div>
          )}

          {/* Share Live Location Button */}
          {sellerPhone && (
            <div className="flex w-full items-center gap-2 sm:w-auto sm:max-w-xs sm:flex-1">
              <Button
                className="min-w-0 flex-1 border-2 border-green-300 bg-white text-green-700 shadow-sm transition-all hover:border-green-400 hover:bg-green-50 hover:shadow-md"
                size="sm"
                variant="outline"
                onClick={handleShareLiveLocation}
              >
                <MessageCircle className="mr-2 size-4" />
                {t("buyerArrivedCard.openWhatsAppChat")}
              </Button>
              <Button
                aria-label={t("buyerArrivedCard.copyPhoneNumber")}
                className="size-9 shrink-0 border-2 border-green-300 bg-white p-0 text-green-700 shadow-sm hover:border-green-400 hover:bg-green-50"
                size="icon"
                variant="outline"
                onClick={() => {
                  const phone = getWhatsAppPhoneNumber()
                  if (phone)
                    void handleCopy(
                      phone,
                      t("buyerArrivedCard.openWhatsAppChat")
                    )
                }}
              >
                <Copy className="size-4" />
              </Button>
            </div>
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
                  markArrivedSuccess
                }
              >
                {markBuyerArrived.isPending ? (
                  <>
                    <Clock className="mr-2 size-4 animate-spin text-white" />
                    {t("buyerArrivedCard.markingAsArrived")}
                  </>
                ) : markArrivedSuccess ? (
                  <>
                    <CheckCircle className="mr-2 size-4" />
                    {t("buyerArrivedCard.arrivedSuccessfully")}
                  </>
                ) : (
                  <>
                    <CheckCircle className="mr-2 size-4" />
                    {t("buyerArrivedCard.markAsArrived")}
                  </>
                )}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md rounded-xl border-0 shadow-xl">
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <CheckCircle className="size-5 text-green-600" />
                  {t("buyerArrivedCard.confirmTitle")}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {t("buyerArrivedCard.confirmDescription")}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-lg">
                  {t("buyerArrivedCard.cancel")}
                </AlertDialogCancel>
                <AlertDialogAction
                  className="rounded-lg bg-orange-600 hover:bg-orange-700"
                  onClick={handleMarkArrived}
                >
                  {t("buyerArrivedCard.confirmButton")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Instructions for sharing location */}
        {sellerPhone && (
          <div className="mt-2 space-y-2 rounded-lg border border-green-200 bg-green-50/80 p-3.5 text-xs text-green-800">
            <p className="font-semibold text-green-900">
              {t("buyerArrivedCard.howToShareTitle")}
            </p>
            <ol className="list-inside list-decimal space-y-1.5">
              <li>{t("buyerArrivedCard.step1")}</li>
              <li>{t("buyerArrivedCard.step2")}</li>
              <li>{t("buyerArrivedCard.step3")}</li>
              <li>{t("buyerArrivedCard.step4")}</li>
              <li>{t("buyerArrivedCard.step5")}</li>
              <li>{t("buyerArrivedCard.step6")}</li>
            </ol>
          </div>
        )}
      </div>
    </div>
  )
}
