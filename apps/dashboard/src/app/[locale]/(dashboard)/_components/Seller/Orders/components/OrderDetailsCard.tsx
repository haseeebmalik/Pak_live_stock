/* eslint-disable react/jsx-max-depth */
"use client"

import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  EGG_SIZE_LABELS,
  EGG_SIZE_WEIGHTS,
  normalizeQuantityToProperUnits,
} from "@package/utils"
import {
  CalendarDays,
  Clock,
  Info,
  MapPin,
  Package,
  Truck,
  User,
} from "lucide-react"
import { useTranslation } from "react-i18next"

import type { SellerNegotiationContext } from "@/lib/sellerStatusAndDateUtils/negotiationUtils"

import {
  formatDateConsistent,
  formatDeliveryDate,
  formatLocationName,
  formatTimeSlot,
} from "@/lib/sellerStatusAndDateUtils/dateUtils"

type OrderDetailsCardProps = {
  order: SellerNegotiationContext
  className?: string
  showTransportHint?: boolean
}

type ProductBadgesProps = {
  order: SellerNegotiationContext
}

function ProductBadges({ order }: ProductBadgesProps) {
  const { t } = useTranslation("orderDetail")
  const productTypeLabel = t(
    `productDetails.productTypes.${order.productType}`,
    {
      defaultValue: order.productType,
    }
  )
  const subtypeKey = order.subtype
    ? String(order.subtype).toUpperCase().replace(/\s+/g, "_")
    : ""
  const subtypeLabel = subtypeKey
    ? t(`productDetails.subtypes.${subtypeKey}`, {
        defaultValue: order.subtype,
      })
    : order.subtype

  return (
    <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
      {/* Product Type Badge */}
      <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-400 bg-gradient-to-r from-blue-500 to-blue-600 px-4 py-1.5 shadow-md">
        <Package className="size-3.5 text-white" />
        <span className="text-sm font-bold uppercase tracking-wide text-white">
          {productTypeLabel}
        </span>
      </div>

      {/* Subtype Badge */}
      {order.subtype && (
        <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-400 bg-gradient-to-r from-purple-500 to-purple-600 px-4 py-1.5 shadow-md">
          <span className="text-sm font-bold uppercase tracking-wide text-white">
            {subtypeLabel}
          </span>
        </div>
      )}

      {/* Weight Range Badge (for CHICKEN) - numbers in LTR so 1-2 stay English in Urdu */}
      {order.productType === "CHICKEN" && order.weightRangeInKgPerUnit && (
        <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-400 bg-gradient-to-r from-orange-500 to-orange-600 px-4 py-1.5 shadow-md">
          <span className="text-xs font-bold uppercase tracking-wide text-white">
            ⚖️ <span dir="ltr">{order.weightRangeInKgPerUnit}</span>{" "}
            {t("productDetails.perChick")}
          </span>
        </div>
      )}

      {/* Egg Size Badge (for EGG) */}
      {order.productType === "EGG" && order.eggSize && (
        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400 bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-1.5 shadow-md">
          <span className="text-xs font-bold uppercase tracking-wide text-white">
            🥚 {EGG_SIZE_LABELS[order.eggSize]} (
            {EGG_SIZE_WEIGHTS[order.eggSize]})
          </span>
        </div>
      )}

      {/* Egg Category Badge (for EGG) */}
      {order.productType === "EGG" && order.eggCategory && (
        <div className="inline-flex items-center gap-1.5 rounded-full border border-green-400 bg-gradient-to-r from-green-500 to-green-600 px-4 py-1.5 shadow-md">
          <span className="text-xs font-bold uppercase tracking-wide text-white">
            📦{" "}
            {order.eggCategory === "TABLE_EGGS"
              ? "Table Eggs"
              : "Hatching Eggs"}
          </span>
        </div>
      )}
    </div>
  )
}

type ProductSummaryCardProps = {
  productType: string
  normalizedQuantity: { value: number; unit: string }
  order: SellerNegotiationContext
}

function ProductSummaryCard({
  productType,
  normalizedQuantity,
  order,
}: ProductSummaryCardProps) {
  const getProductIcon = () => {
    switch (productType) {
      case "CHICKEN":
        return "🐔"
      case "EGG":
        return "🥚"
      case "MILK":
        return "🥛"
      default:
        return "📦"
    }
  }

  const getProductColor = () => {
    switch (productType) {
      case "CHICKEN":
        return "from-orange-100 to-yellow-100 border-orange-200"
      case "EGG":
        return "from-yellow-100 to-amber-100 border-yellow-200"
      case "MILK":
        return "from-blue-100 to-cyan-100 border-blue-200"
      default:
        return "from-gray-100 to-slate-100 border-gray-200"
    }
  }

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br p-4 text-center sm:p-8 ${getProductColor()} shadow-inner`}
    >
      <div className="absolute inset-0 bg-white/20 backdrop-blur-sm" />
      <div className="relative z-10">
        <div className="mb-3 text-4xl drop-shadow-sm sm:text-6xl">
          {getProductIcon()}
        </div>
        <div className="space-y-2">
          <p className="text-xl font-bold tracking-tight text-slate-800 sm:text-3xl">
            {normalizedQuantity.value}{" "}
            <span className="text-lg font-medium text-slate-600 sm:text-2xl">
              {normalizedQuantity.unit}
            </span>
          </p>
          <ProductBadges order={order} />
        </div>
      </div>
    </div>
  )
}

export function OrderDetailsCard({
  order,
  className,
  showTransportHint = false,
}: OrderDetailsCardProps) {
  const { t: tNeg } = useTranslation("negotiation")
  const deliveryInfo = formatDeliveryDate(order.deliveryDate)

  // Normalize quantity display to proper units
  const normalizedQuantity = normalizeQuantityToProperUnits(order.productType, {
    value: order.quantity,
    unit: order.unit,
  })

  const getTimeSlotDisplay = () => {
    if (order.deliveryTimeSlot) {
      return formatTimeSlot({
        startTime: order.deliveryTimeSlot.startTime,
        endTime: order.deliveryTimeSlot.endTime,
        // timezone: order.deliveryTimeSlot.timezone || "PKT",
      })
    }
    return tNeg("seller.orderDetails.flexible")
  }

  return (
    <Card
      className={`border-l-4 border-l-blue-500 shadow-md transition-shadow duration-200 hover:shadow-lg ${className ?? ""}`}
    >
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="size-5" />
          {tNeg("seller.orderDetails.title")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        {/* Enhanced Product Summary */}
        <ProductSummaryCard
          normalizedQuantity={normalizedQuantity}
          order={order}
          productType={order.productType}
        />

        {/* Enhanced Information Grid */}
        <div className="space-y-4">
          {/* Buyer Information */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200/60 bg-gradient-to-r from-slate-50 to-gray-50 p-4 transition-colors hover:border-slate-300/60">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white p-2 shadow-sm">
                <User className="size-4 text-slate-600" />
              </div>
              <span className="font-medium text-slate-700">
                {tNeg("seller.orderDetails.buyer")}
              </span>
            </div>
            <span className="font-semibold text-slate-800">
              {order.buyerName}
            </span>
          </div>

          {/* Delivery Date */}
          <div className="flex items-center justify-between rounded-xl border border-blue-200/60 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 transition-colors hover:border-blue-300/60">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white p-2 shadow-sm">
                <CalendarDays className="size-4 text-blue-600" />
              </div>
              <span className="font-medium text-blue-700">
                {order.hasOwnVehicle
                  ? tNeg("seller.orderDetails.pickUpDate")
                  : tNeg("seller.orderDetails.deliveryDate")}
              </span>
            </div>
            <div className="text-right">
              <p className="font-semibold leading-tight text-blue-800">
                {deliveryInfo.dayLabel}
              </p>
              <p className="text-xs leading-tight text-blue-600">
                {formatDateConsistent(order.deliveryDate)}
              </p>
            </div>
          </div>

          {/* Time Slot */}
          <div className="flex items-center justify-between rounded-xl border border-green-200/60 bg-gradient-to-r from-green-50 to-emerald-50 p-4 transition-colors hover:border-green-300/60">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white p-2 shadow-sm">
                <Clock className="size-4 text-green-600" />
              </div>
              <span className="font-medium text-green-700">
                {tNeg("seller.orderDetails.timeSlot")}
              </span>
            </div>
            <Badge
              className="border-green-200 bg-white/80 font-medium text-green-700 shadow-sm"
              variant="outline"
            >
              {getTimeSlotDisplay()}
            </Badge>
          </div>

          {/* Location */}
          <div className="flex items-start justify-between rounded-xl border border-purple-200/60 bg-gradient-to-r from-purple-50 to-pink-50 p-4 transition-colors hover:border-purple-300/60">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white p-2 shadow-sm">
                <MapPin className="size-4 text-purple-600" />
              </div>
              <span className="font-medium text-purple-700">
                {tNeg("seller.orderDetails.location")}
              </span>
            </div>
            <div className="min-w-0 flex-1 text-right">
              {/* Address breakdown (Tehsil, District, Province) */}
              {(order.deliveryTehsil ||
                order.deliveryDistrict ||
                order.deliveryProvince) && (
                <div className="mb-2 text-sm font-medium text-purple-800">
                  {[
                    formatLocationName(order.deliveryTehsil),
                    formatLocationName(order.deliveryDistrict),
                    formatLocationName(order.deliveryProvince),
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </div>
              )}
              {/* View Location link */}
              {order.deliveryLocation && (
                <a
                  className="text-sm font-semibold text-purple-600 underline transition-colors hover:text-purple-800"
                  href={order.deliveryLocation}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {tNeg("seller.orderDetails.viewLocation")}
                </a>
              )}
            </div>
          </div>

          {/* Transport */}
          <div
            className={`flex items-center justify-between rounded-xl border p-4 transition-colors ${
              order.hasOwnVehicle
                ? "border-gray-200/60 bg-gradient-to-r from-gray-50 to-gray-100 opacity-75"
                : "border-amber-200/60 bg-gradient-to-r from-amber-50 to-orange-50 hover:border-amber-300/60"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white p-2 shadow-sm">
                <Truck
                  className={`size-4 ${order.hasOwnVehicle ? "text-gray-600" : "text-amber-600"}`}
                />
              </div>
              <span
                className={`font-medium ${order.hasOwnVehicle ? "text-gray-700" : "text-amber-700"}`}
              >
                {tNeg("seller.orderDetails.transport")}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`font-semibold ${order.hasOwnVehicle ? "text-gray-800" : "text-amber-800"}`}
              >
                {order.hasOwnVehicle
                  ? tNeg("seller.orderDetails.buyerArranges")
                  : tNeg("seller.orderDetails.needed")}
              </span>
              {!order.hasOwnVehicle && (
                <div className="size-2 animate-pulse rounded-full bg-red-400" />
              )}
            </div>
          </div>
        </div>

        {/* Enhanced Transport Hint */}
        {showTransportHint && !order.hasOwnVehicle && (
          <div className="relative rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-blue-100 p-2">
                <Info className="size-4 text-blue-600" />
              </div>
              <div>
                <p className="mb-1 text-sm font-medium text-blue-800">
                  {tNeg("seller.orderDetails.transportOpportunity")}
                </p>
                <p className="text-sm text-blue-700">
                  {tNeg("seller.orderDetails.transportOpportunityMessage")}
                </p>
              </div>
            </div>
            <div className="absolute right-2 top-2">
              <div className="text-2xl">💡</div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
