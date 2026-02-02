/* eslint-disable import/order, sort-imports, no-nested-ternary, react/jsx-max-depth, react/no-unescaped-entities */
"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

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
import {
  AlertCircle,
  CheckCircle,
  Clock,
  MessageCircle,
  Navigation,
} from "lucide-react"

type SellerArrivedCardProps = {
  isMarkingArrived: boolean
  showArrivedConfirmation: boolean
  buyerPhone?: string
  buyerCountryCode?: string
  buyerLocation?: string
  onOpenChange: (open: boolean) => void
  onMarkArrived: () => void
}

export function SellerArrivedCard({
  isMarkingArrived,
  showArrivedConfirmation,
  buyerPhone,
  buyerCountryCode = "+92",
  buyerLocation,
  onOpenChange,
  onMarkArrived,
}: SellerArrivedCardProps) {
  const [markArrivedSuccess, setMarkArrivedSuccess] = useState(false)

  // Sync markArrivedSuccess state when isMarkingArrived changes
  useEffect(() => {
    if (isMarkingArrived && !showArrivedConfirmation) {
      // If marking is complete and dialog is closed, mark as success
      setMarkArrivedSuccess(true)
    }
  }, [isMarkingArrived, showArrivedConfirmation])

  const handleShareLiveLocation = () => {
    if (!buyerPhone) return
    // Remove country code if phone already starts with it
    let phoneNumber = buyerPhone
    if (buyerPhone.startsWith("+")) {
      phoneNumber = buyerPhone
    } else if (buyerPhone.startsWith(buyerCountryCode.replace("+", ""))) {
      // Phone already has country code without +
      phoneNumber = `+${buyerPhone}`
    } else {
      phoneNumber = `${buyerCountryCode}${buyerPhone}`
    }
    const phoneDigits = phoneNumber.replace(/[^0-9]/g, "")
    // Open WhatsApp chat without pre-filled message
    const whatsappUrl = `https://wa.me/${phoneDigits}`
    window.open(whatsappUrl, "_blank")
  }

  // Parse buyer location if it's a JSON string
  const getBuyerLocationUrl = () => {
    if (!buyerLocation) return null
    try {
      const parsed =
        typeof buyerLocation === "string"
          ? JSON.parse(buyerLocation)
          : buyerLocation
      if (parsed && typeof parsed === "object" && "googleMapsUrl" in parsed) {
        return parsed.googleMapsUrl
      }
    } catch {
      // If parsing fails, treat as URL string
    }
    return buyerLocation
  }

  const locationUrl = getBuyerLocationUrl()
  const { t } = useTranslation("orderDetail")

  return (
    <div className="rounded-lg border-2 border-orange-200 p-5 shadow-md">
      <div className="flex flex-col gap-4">
        {/* Header Section - Centered */}
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 rounded-full bg-orange-100 p-2.5 shadow-sm">
            <CheckCircle className="size-6 text-orange-600" />
          </div>
          <h4 className="mb-2 text-base font-semibold text-orange-800">
            {t("seller.sellerArrivedCard.title")}
          </h4>
          <p className="text-sm text-orange-700">
            {t("seller.sellerArrivedCard.description")}
          </p>
        </div>

        {/* Important Notice */}
        {buyerPhone && (
          <div className="flex items-start gap-2.5 rounded-lg border-2 border-amber-300 bg-amber-50/90 p-3.5">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-600" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-amber-900">
                {t("seller.sellerArrivedCard.importantTitle")}
              </p>
              <p className="mt-1 text-xs text-amber-800">
                {t("seller.sellerArrivedCard.importantDescription")}
              </p>
            </div>
          </div>
        )}

        {/* Action Buttons Section */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* View on Maps Button */}
          {locationUrl && (
            <Button
              className="w-full border-2 border-blue-300 bg-white text-blue-700 shadow-sm transition-all hover:border-blue-400 hover:bg-blue-50 hover:shadow-md sm:w-auto sm:max-w-xs sm:flex-1"
              size="sm"
              variant="outline"
              onClick={() => {
                if (locationUrl) window.open(locationUrl, "_blank")
              }}
            >
              <Navigation className="mr-2 size-4" />
              {t("seller.sellerArrivedCard.viewBuyerLocation")}
            </Button>
          )}

          {/* Share Live Location Button */}
          {buyerPhone && (
            <Button
              className="w-full border-2 border-orange-300 bg-white text-orange-700 shadow-sm transition-all hover:border-orange-400 hover:bg-orange-50 hover:shadow-md sm:w-auto sm:max-w-xs sm:flex-1"
              size="sm"
              variant="outline"
              onClick={handleShareLiveLocation}
            >
              <MessageCircle className="mr-2 size-4" />
              {t("seller.sellerArrivedCard.openWhatsApp")}
            </Button>
          )}

          {/* Arrived at Buyer Location Button */}
          <AlertDialog
            open={showArrivedConfirmation}
            onOpenChange={onOpenChange}
          >
            <AlertDialogTrigger asChild>
              <Button
                className="w-full bg-orange-600 text-white shadow-md transition-all hover:bg-orange-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:max-w-xs sm:flex-1 sm:px-8"
                disabled={isMarkingArrived || markArrivedSuccess}
                size="sm"
              >
                {isMarkingArrived ? (
                  <>
                    <Clock className="mr-2 size-4 animate-spin text-white" />
                    {t("seller.sellerArrivedCard.markingAsArrived")}
                  </>
                ) : markArrivedSuccess ? (
                  <>
                    <CheckCircle className="mr-2 size-4" />
                    {t("seller.sellerArrivedCard.arrivedSuccessfully")}
                  </>
                ) : (
                  <>
                    <CheckCircle className="mr-2 size-4" />
                    {t("seller.sellerArrivedCard.markAsArrived")}
                  </>
                )}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md rounded-xl border-0 shadow-xl">
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <CheckCircle className="size-5 text-orange-600" />
                  {t("seller.sellerArrivedCard.confirmTitle")}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {t("seller.sellerArrivedCard.confirmDescription")}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-lg">
                  {t("seller.sellerArrivedCard.cancel")}
                </AlertDialogCancel>
                <AlertDialogAction
                  className="rounded-lg bg-orange-600 hover:bg-orange-700"
                  onClick={onMarkArrived}
                >
                  {t("seller.sellerArrivedCard.confirmButton")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Instructions for sharing location */}
        {buyerPhone && (
          <div className="mt-2 space-y-2 rounded-lg border border-orange-200 bg-orange-50/80 p-3.5 text-xs text-orange-800">
            <p className="font-semibold text-orange-900">
              {t("seller.sellerArrivedCard.howToShareTitle")}
            </p>
            <ol className="list-inside list-decimal space-y-1.5">
              <li>{t("seller.sellerArrivedCard.step1")}</li>
              <li>{t("seller.sellerArrivedCard.step2")}</li>
              <li>{t("seller.sellerArrivedCard.step3")}</li>
              <li>{t("seller.sellerArrivedCard.step4")}</li>
              <li>{t("seller.sellerArrivedCard.step5")}</li>
              <li>{t("seller.sellerArrivedCard.step6")}</li>
            </ol>
          </div>
        )}
      </div>
    </div>
  )
}
