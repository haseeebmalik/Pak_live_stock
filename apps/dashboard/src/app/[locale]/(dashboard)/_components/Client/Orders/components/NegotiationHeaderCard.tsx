/* eslint-disable import/order, sort-imports */
"use client"

import { useTranslation } from "react-i18next"

import { $Enums } from "@package/db"
import { Badge } from "@package/ui/badge"
import { Card, CardHeader } from "@package/ui/card"

import { formatDate, formatTimeSlotString } from "@/lib/buyerStatusAndDateUtils"

type OrderContext = {
  productType: $Enums.FarmType
  subtype: string
  quantity: number
  unit: string
  deliveryDate?: string
  deliveryTimeSlot?: { startTime: string; endTime: string; timezone: string }
  hasOwnVehicle?: boolean
  weightRangeInKgPerUnit?: string
  eggSize?: $Enums.EggSize
  eggCategory?: $Enums.EggCategory
}

type NegotiationHeaderCardProps = {
  orderContext: OrderContext
  effectiveStatus: $Enums.OrderStatus
}

export function NegotiationHeaderCard({
  orderContext,
  effectiveStatus,
}: NegotiationHeaderCardProps) {
  const { t } = useTranslation("negotiation")

  const getStatusColor = (status: $Enums.OrderStatus) => {
    switch (status) {
      case $Enums.OrderStatus.ORDER_PENDING:
        return "bg-amber-100 text-amber-800 border-amber-200"
      case $Enums.OrderStatus.ORDER_CONFIRMED:
        return "bg-green-100 text-green-800 border-green-200"
      case $Enums.OrderStatus.ORDER_EXPIRED:
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <Card className="relative overflow-hidden border-0 bg-white shadow-lg ring-1 ring-gray-200/50">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-50 via-blue-50 to-cyan-50 opacity-50" />

      <CardHeader className="relative space-y-4 p-4 sm:space-y-6 sm:p-6 lg:p-8">
        {/* Header with icon and title */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2 text-xs text-gray-600 sm:text-sm">
                <div className="size-2 animate-pulse rounded-full bg-blue-500" />
                <span>{t("headerCard.activeNegotiation")}</span>
              </div>
            </div>
          </div>

          {/* Order details badge */}
          <div className="flex flex-row flex-wrap items-center justify-end gap-2">
            <Badge
              className={`rounded-full border-2 px-3 py-1 text-xs font-medium sm:px-4 sm:py-2 sm:text-sm ${getStatusColor(effectiveStatus)}`}
              variant="outline"
            >
              {t(`orderStatuses.${effectiveStatus}` as const)}
            </Badge>
            <div className="rounded-full border border-indigo-500/30 bg-gradient-to-r from-indigo-500 to-blue-600 px-3 py-1 text-white shadow-md sm:px-4 sm:py-2">
              <div className="flex items-baseline justify-center gap-1 leading-none">
                <span className="text-sm font-bold sm:text-base">
                  {orderContext.quantity}
                </span>
                <span className="text-[10px] uppercase tracking-wide opacity-95 sm:text-xs">
                  {orderContext.unit}
                </span>
              </div>
            </div>
            {/* Product-specific quick tags */}
            {orderContext.productType === "CHICKEN" &&
              orderContext.weightRangeInKgPerUnit && (
                <Badge
                  className="rounded-full border-2 bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-800 sm:px-4 sm:py-2 sm:text-sm"
                  variant="outline"
                >
                  <span dir="ltr">{orderContext.weightRangeInKgPerUnit}</span>{" "}
                  {t("headerCard.perChick")}
                </Badge>
              )}
            {orderContext.productType === "EGG" && (
              <>
                {orderContext.eggCategory && (
                  <Badge
                    className="rounded-full border-2 bg-purple-100 px-3 py-1 text-xs font-medium text-purple-800 sm:px-4 sm:py-2 sm:text-sm"
                    variant="outline"
                  >
                    {orderContext.eggCategory}
                  </Badge>
                )}
                {orderContext.eggSize && (
                  <Badge
                    className="rounded-full border-2 bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800 sm:px-4 sm:py-2 sm:text-sm"
                    variant="outline"
                  >
                    {orderContext.eggSize}
                  </Badge>
                )}
              </>
            )}
          </div>
        </div>

        {/* Product details */}
        <div className="rounded-xl border border-gray-200/50 bg-gradient-to-r from-gray-50 to-blue-50/50 p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex-1 space-y-2">
              <h3 className="text-base font-semibold text-gray-900 sm:text-lg">
                {orderContext.productType} - {orderContext.subtype}
              </h3>
              <p className="text-xs text-gray-600 sm:text-sm">
                {t("headerCard.reviewAndRespond")}
              </p>

              {orderContext.productType === "EGG" &&
                (orderContext.eggCategory || orderContext.eggSize) && (
                  <div className="text-xs text-gray-700">
                    {orderContext.eggCategory && (
                      <span className="mr-2">
                        {t("headerCard.category")}:{" "}
                        <span className="font-medium">
                          {orderContext.eggCategory}
                        </span>
                      </span>
                    )}
                    {orderContext.eggSize && (
                      <span>
                        {t("headerCard.size")}:{" "}
                        <span className="font-medium">
                          {orderContext.eggSize}
                        </span>
                      </span>
                    )}
                  </div>
                )}
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500 sm:text-sm">
              <svg
                className="size-3 shrink-0 sm:size-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
              <span className="whitespace-nowrap">
                {t("headerCard.offersTimeSensitive")}
              </span>
            </div>
          </div>
        </div>

        {/* Delivery Information */}
        {(orderContext.deliveryDate ||
          orderContext.deliveryTimeSlot ||
          orderContext.hasOwnVehicle !== undefined) && (
          <div className="grid grid-cols-1 gap-3 text-sm md:grid-cols-2 lg:grid-cols-3">
            {orderContext.deliveryDate && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  {orderContext.hasOwnVehicle
                    ? t("headerCard.pickUpDate")
                    : t("headerCard.deliveryDate")}
                </span>
                <span className="font-semibold">
                  {formatDate(orderContext.deliveryDate)}
                </span>
              </div>
            )}
            {orderContext.deliveryTimeSlot && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  {t("headerCard.timeSlot")}
                </span>
                <span className="font-semibold">
                  {formatTimeSlotString(
                    `${orderContext.deliveryTimeSlot.startTime} - ${orderContext.deliveryTimeSlot.endTime} ${orderContext.deliveryTimeSlot.timezone}`
                  )}
                </span>
              </div>
            )}
            {orderContext.hasOwnVehicle !== undefined && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  {t("headerCard.transport")}
                </span>
                <span className="font-semibold">
                  {orderContext.hasOwnVehicle
                    ? t("headerCard.buyerProvidesTransport")
                    : t("headerCard.sellerProvidesTransport")}
                </span>
              </div>
            )}
          </div>
        )}
      </CardHeader>
    </Card>
  )
}
