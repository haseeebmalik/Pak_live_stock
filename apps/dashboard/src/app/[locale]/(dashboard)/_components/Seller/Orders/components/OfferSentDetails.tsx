/* eslint-disable react/jsx-max-depth, import/order, no-nested-ternary */
"use client"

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
import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Label } from "@package/ui/label"
import { BUYER_SERVICE_FEE } from "@package/utils"
import { CheckCircle, Clock, DollarSign, Truck, X } from "lucide-react"

import type {
  SellerNegotiationContext,
  SellerOfferData,
} from "@/lib/sellerStatusAndDateUtils/negotiationUtils"

import {
  formatCurrency,
  formatDateTimeConsistent,
  getSellerOfferExpirationBanner,
} from "@/lib/sellerStatusAndDateUtils/dateUtils"

import { OrderDetailsCard } from "./OrderDetailsCard"

type OfferSentDetailsProps = {
  order: SellerNegotiationContext
  offer: SellerOfferData
  onWithdraw?: () => void
  isWithdrawing?: boolean
}

export function OfferSentDetails({
  order,
  offer,
  onWithdraw,
  isWithdrawing = false,
}: OfferSentDetailsProps) {
  const { t } = useTranslation("negotiation")

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <OrderDetailsCard order={order} />

      {/* Your Offer Details */}
      <Card className="border-l-4 border-l-blue-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="size-5" />
            {t("seller.offerSent.yourOffer")}
            <Badge className="bg-blue-100 text-blue-800">
              {t("seller.offerSent.sent")}
            </Badge>
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {t("seller.offerSent.waitingForBuyer")}
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Offer Amount */}
          <div className="space-y-3">
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
              <Label className="text-xs uppercase tracking-wide text-blue-700">
                {t("seller.offerSent.yourOfferLabel")}
              </Label>
              <div className="mt-2 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-2xl font-bold text-blue-900">
                    {formatCurrency(offer.pricePerUnit)}
                  </p>
                  <p className="text-xs text-blue-600">
                    {t("seller.counterResponse.perUnit", { unit: order.unit })}
                  </p>
                </div>
                <div>
                  <p className="text-lg font-semibold text-blue-700">
                    {formatCurrency(offer.totalAmount)}
                  </p>
                  <p className="text-xs text-blue-600">
                    {t("seller.offerSent.orderAmount")}
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-green-200 bg-green-50 p-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-green-700">
                    {t("seller.offerSent.orderAmountLabel")}
                  </span>
                  <span className="font-semibold text-green-800">
                    PKR {offer.totalAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-green-700">
                    {t("seller.offerSent.serviceFee")}
                  </span>
                  <span className="font-semibold text-green-800">
                    PKR {BUYER_SERVICE_FEE}
                  </span>
                </div>
                <p className="text-xs text-green-600">
                  {t("seller.offerSent.serviceFeeHint")}
                </p>
                <div className="flex items-center justify-between border-t border-green-300 pt-3">
                  <span className="text-base font-semibold text-green-900">
                    {t("seller.offerSent.subtotal")}
                  </span>
                  <span className="text-xl font-bold text-green-900">
                    PKR{" "}
                    {(offer.totalAmount + BUYER_SERVICE_FEE).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Offer Details */}
          <div className="space-y-3">
            {(offer.flockId || offer.flockName) && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  {t("seller.offerSent.selectedFlock")}
                </span>
                <span className="text-sm font-medium">
                  {offer.flockName || offer.flockId}
                </span>
              </div>
            )}

            {offer.weightPerBirdKg != null && offer.weightPerBirdKg > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  {t("seller.offerSent.weightPerBirdKg")}
                </span>
                <span className="text-sm font-medium">
                  {offer.weightPerBirdKg} kg
                </span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Truck className="size-4 text-muted-foreground" />
                <span className="text-sm font-medium">
                  {t("seller.offerSent.transportService")}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {offer.offersTransport && (
                  <CheckCircle className="size-4 text-green-600" />
                )}
                <span
                  className={`text-sm font-medium ${
                    offer.offersTransport ? "text-green-600" : "text-gray-600"
                  }`}
                >
                  {offer.offersTransport
                    ? t("seller.offerSent.included")
                    : t("seller.offerSent.notIncluded")}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="size-4 text-muted-foreground" />
                <span className="text-sm font-medium">
                  {t("seller.offerSent.offerCreated")}
                </span>
              </div>
              <span className="text-sm font-medium">
                {formatDateTimeConsistent(offer.createdAt)}
              </span>
            </div>
          </div>

          {/* Offer Expiration Notification */}
          {(() => {
            const banner = getSellerOfferExpirationBanner(offer.expiresAt)
            if (!banner) return null

            const time = banner.expiresAt
              ? formatDateTimeConsistent(banner.expiresAt)
              : "N/A"
            const bannerLabel = !banner.expiresAt
              ? banner.isExpired
                ? t("seller.expirationBanner.offerExpired")
                : t("seller.expirationBanner.offerExpires")
              : banner.isExpired
                ? t("seller.expirationBanner.offerExpiredRemoved")
                : t("seller.expirationBanner.offerExpiresBefore", { time })

            return (
              <div className={`rounded-lg border p-4 ${banner.bannerClass}`}>
                <div className="text-sm font-medium">{bannerLabel}</div>
                {!banner.isExpired && (
                  <div className="mt-2 text-xs text-muted-foreground">
                    {t("seller.offerSent.expirationHint")}
                  </div>
                )}
              </div>
            )
          })()}

          {/* Status Message */}
          <div className="rounded-lg bg-gray-50 p-4 text-center">
            <p className="text-sm font-medium text-gray-700">
              {t("seller.offerSent.waitingMessage")}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {t("seller.offerSent.notifiedWhen")}
            </p>
          </div>

          {/* Withdraw Button */}
          {onWithdraw && (
            <div className="border-t pt-4">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    className="w-full border-red-200 text-red-600 hover:border-red-300 hover:bg-red-50"
                    disabled={isWithdrawing}
                    variant="outline"
                  >
                    <X className="mr-2 size-4" />
                    {isWithdrawing
                      ? t("seller.offerSent.withdrawing")
                      : t("seller.offerSent.withdrawOffer")}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="mx-auto w-full max-w-[min(26rem,calc(100%-2rem))]">
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      {t("seller.offerSent.withdrawTitle")}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      {t("seller.offerSent.withdrawDescription")}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={isWithdrawing}>
                      {t("seller.offerSent.cancel")}
                    </AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-orange-600 text-white hover:bg-orange-700"
                      disabled={isWithdrawing}
                      onClick={onWithdraw}
                    >
                      {t("seller.offerSent.confirmWithdraw")}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              <p className="mt-2 text-center text-xs text-muted-foreground">
                {t("seller.offerSent.withdrawAnytime")}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
