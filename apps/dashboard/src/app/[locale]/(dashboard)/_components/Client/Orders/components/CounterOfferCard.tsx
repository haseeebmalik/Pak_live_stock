/*eslint-disable import/order */
"use client"

import { useTranslation } from "react-i18next"

import { Card, CardHeader, CardTitle } from "@package/ui/card"
import { BUYER_SERVICE_FEE } from "@package/utils"

import { useAuth } from "@/hooks/useAuth"

import type { $Enums } from "@package/db"

type Offer = {
  id: string
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
  status: $Enums.OfferStatus
  hasCounterOffer?: boolean
  counterPricePerUnit?: number
  counterTransportOffer?: boolean
}

type OrderContext = {
  quantity: number
  unit: string
}

type CounterOfferCardProps = {
  offer: Offer
  orderContext: OrderContext
  lastCounter: { price: number; transport: boolean } | null
}

export function CounterOfferCard({
  offer,
  orderContext,
  lastCounter,
}: CounterOfferCardProps) {
  const { t } = useTranslation("negotiation")
  const { userQuery } = useAuth()
  const freeOrdersRemaining = userQuery.data?.freeOrdersRemaining ?? 0
  const hasFreeOrders = freeOrdersRemaining > 0
  const serviceFee = hasFreeOrders ? 0 : BUYER_SERVICE_FEE

  const counterPrice =
    lastCounter?.price ?? offer.counterPricePerUnit ?? offer.pricePerUnit
  const counterTransport =
    lastCounter?.transport ?? offer.counterTransportOffer ?? false

  const diffPerUnit = counterPrice - offer.pricePerUnit
  const totalDiff = Math.round(diffPerUnit * orderContext.quantity * 100) / 100
  const isSaving = totalDiff < 0
  const color = isSaving ? "text-green-700" : "text-red-700"
  const bg = isSaving
    ? "bg-green-50 border-green-200"
    : "bg-red-50 border-red-200"
  const label = isSaving
    ? t("counterOfferCard.savingsOnOrder")
    : t("counterOfferCard.increaseOnOrder")

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <svg
            className="size-5 text-yellow-600"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 11h-2V7h2v6zm0 4h-2v-2h2v2z" />
          </svg>
          {t("counterOfferCard.title")}
        </CardTitle>
      </CardHeader>
      <div className="px-6 pb-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-4 shadow-sm">
            <div className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              {t("counterOfferCard.sellersOffer")}
            </div>
            <div className="mt-1 text-2xl font-extrabold text-blue-800">
              PKR {offer.pricePerUnit}{" "}
              <span className="text-sm font-semibold text-blue-600">
                / {orderContext.unit}
              </span>
            </div>
            <div className="mt-2 rounded-lg border border-blue-200 bg-blue-100 p-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-blue-800">
                  {t("counterOfferCard.totalOrderValue")}
                </span>
                <span className="text-sm font-bold text-blue-900">
                  PKR {offer.totalAmount.toLocaleString()}
                </span>
              </div>
            </div>
            <div className="mt-1 text-xs text-blue-700">
              {t("counterOfferCard.transport")}{" "}
              {offer.offersTransport
                ? t("counterOfferCard.sellerProvidesTransport")
                : t("counterOfferCard.buyerProvidesTransport")}
            </div>
          </div>
          <div className="rounded-xl border border-yellow-200 bg-gradient-to-br from-yellow-50 to-white p-4 shadow-sm">
            <div className="text-xs font-semibold uppercase tracking-wide text-yellow-700">
              {t("counterOfferCard.yourCounterOffer")}
            </div>
            <div className="mt-1 text-2xl font-extrabold text-yellow-800">
              PKR {counterPrice}{" "}
              <span className="text-sm font-semibold text-yellow-700">
                / {orderContext.unit}
              </span>
            </div>
            <div className="mt-2 rounded-lg border border-yellow-200 bg-yellow-100 p-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-yellow-800">
                  {t("counterOfferCard.totalOrderValue")}
                </span>
                <span className="text-sm font-bold text-yellow-900">
                  PKR {(counterPrice * orderContext.quantity).toLocaleString()}
                </span>
              </div>
            </div>
            <div className="mt-1 text-xs text-yellow-700">
              {t("counterOfferCard.transport")}{" "}
              {counterTransport
                ? t("counterOfferCard.sellerProvidesTransport")
                : t("counterOfferCard.buyerProvidesTransport")}
            </div>
            <div className={`mt-3 rounded-lg border ${bg} p-2 text-xs`}>
              <div className="flex items-center justify-between">
                <span className="font-medium">{label}</span>
                <span className={`font-bold ${color}`}>
                  PKR {Math.abs(totalDiff).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-green-700">
                {t("counterOfferCard.orderAmount")}
              </span>
              <span className="font-semibold text-green-800">
                PKR {(counterPrice * orderContext.quantity).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-green-700">
                {t("counterOfferCard.serviceFee")}
              </span>
              {hasFreeOrders ? (
                <div className="flex items-center gap-2">
                  <span className="font-semibold line-through text-muted-foreground">
                    PKR {BUYER_SERVICE_FEE}
                  </span>
                  <span className="font-semibold text-green-800">PKR 0</span>
                </div>
              ) : (
                <span className="font-semibold text-green-800">
                  PKR {BUYER_SERVICE_FEE}
                </span>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-green-300 pt-3">
              <span className="text-base font-semibold text-green-900">
                {t("counterOfferCard.subtotal")}
              </span>
              <span className="text-xl font-bold text-green-900">
                PKR{" "}
                {(
                  counterPrice * orderContext.quantity +
                  serviceFee
                ).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
        <div className="mt-4 rounded-lg bg-gray-50 p-3 text-xs text-gray-600">
          {t("counterOfferCard.waitingForSeller")}
        </div>
      </div>
    </Card>
  )
}
