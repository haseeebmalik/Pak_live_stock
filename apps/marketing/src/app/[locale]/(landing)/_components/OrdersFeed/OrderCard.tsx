/* eslint-disable no-nested-ternary, import/order */
"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card } from "@package/ui/card"
import { Send } from "lucide-react"
import { useTranslation } from "react-i18next"

import type { OrderListItem } from "./types"
import type { FarmProductType } from "@package/utils"
import { CHICKEN_WEIGHT_RANGE_LABELS } from "@package/utils"

import { formatLocationName, formatPeriod, formatTimeSlot } from "./utils"

function ProductIcon({ productType }: { productType: FarmProductType }) {
  if (productType === "CHICKEN") {
    return (
      <div className="flex size-5 items-center justify-center text-lg font-bold">
        🐔
      </div>
    )
  }
  if (productType === "EGG") {
    return (
      <div className="flex size-5 items-center justify-center text-lg font-bold">
        🥚
      </div>
    )
  }
  return (
    <div className="flex size-5 items-center justify-center text-lg font-bold">
      🥛
    </div>
  )
}

type Props = {
  order: OrderListItem
  onPostOffer?: (orderId: string) => void
  onViewDetails?: (orderId: string) => void
  // When true, primary actions are disabled (used before orders launch)
  isActionsDisabled?: boolean
}

export function OrderCard({
  order: o,
  onPostOffer,
  onViewDetails,
  isActionsDisabled,
}: Props) {
  const { t, i18n } = useTranslation("common")
  const locale = i18n.language || "en"

  const formatQuantity = () => {
    const value = new Intl.NumberFormat(locale).format(o.quantity.value)
    const unitKey =
      o.quantity.unit === "KG"
        ? "kg"
        : o.quantity.unit === "DOZEN"
          ? "dozen"
          : "liters"
    return `${value} ${t(`marketing.orders.units.${unitKey}`)}`
  }

  const quantityWithFrequency = () => {
    const qty = formatQuantity()
    return o.isRecurringOrder || !!o.contractId
      ? `${qty} ${t("marketing.orders.perOrder")}`
      : qty
  }

  const productTitle = () => {
    const base =
      o.productType === "CHICKEN"
        ? t("marketing.orders.products.chicken")
        : o.productType === "EGG"
          ? t("marketing.orders.products.eggs")
          : t("marketing.orders.products.milk")

    const subtypeLabel = o.productSubType
      ? t(`marketing.orders.subtypes.${o.productSubType.toLowerCase()}`, {
          defaultValue: o.productSubType,
        })
      : ""

    return `${base}${subtypeLabel ? ` • ${subtypeLabel}` : ""}`
  }

  return (
    <Card
      key={o.id}
      className={`group overflow-hidden border-0 bg-white shadow-sm ring-1 ring-gray-200/60 transition-all duration-200 ${
        isActionsDisabled
          ? "cursor-not-allowed opacity-70"
          : "hover:shadow-md hover:ring-gray-300/60"
      }`}
    >
      <div className="border-b border-gray-100 bg-gray-50/50 px-6 py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-orange-100 text-orange-600 shadow-sm">
              <ProductIcon productType={o.productType} />
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {productTitle()}
              </h3>
              <div className="text-lg font-semibold text-gray-900">
                {quantityWithFrequency()}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {o.isRecurringOrder || !!o.contractId ? (
              <Badge className="border-emerald-200 bg-emerald-100 px-2.5 py-0.5 text-xs leading-tight text-emerald-700">
                {t("marketing.orders.badges.contract")}
              </Badge>
            ) : (
              <Badge
                className="border-orange-200 bg-orange-100 px-2.5 py-0.5 text-xs leading-tight text-orange-700"
                variant="secondary"
              >
                {t("marketing.orders.badges.order")}
              </Badge>
            )}
          </div>
        </div>
        <div className="mt-2 flex min-h-[28px] flex-wrap items-center gap-2">
          {o.productType === "CHICKEN" && o.weightRangeInKgPerUnit && (
            <Badge
              className="border-amber-200 bg-amber-100 text-xs text-amber-800"
              variant="secondary"
            >
              {(() => {
                const rangeKey = `${o.weightRangeInKgPerUnit.min}-${o.weightRangeInKgPerUnit.max}kg`
                return t(`marketing.orders.weightRangeLabels.${rangeKey}`, {
                  defaultValue:
                    CHICKEN_WEIGHT_RANGE_LABELS[
                      rangeKey as keyof typeof CHICKEN_WEIGHT_RANGE_LABELS
                    ],
                })
              })()}
            </Badge>
          )}
          {o.productType === "EGG" && o.eggCategory && (
            <Badge
              className="border-blue-200 bg-blue-100 text-xs text-blue-700"
              variant="secondary"
            >
              {o.eggCategory}
            </Badge>
          )}
          {o.productType === "EGG" && o.productSubType && (
            <Badge
              className="border-amber-200 bg-amber-50 text-xs text-amber-700"
              variant="outline"
            >
              {o.productSubType}
            </Badge>
          )}
          <Badge
            className="border-green-200 bg-green-100 text-xs text-green-700"
            variant="secondary"
          >
            {t("marketing.orders.badges.cod")}
          </Badge>
        </div>
      </div>

      <div className="space-y-4 p-6">
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-2 text-sm text-gray-600 sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-700">
                {o.hasOwnVehicle
                  ? t("marketing.orders.labels.pickup")
                  : t("marketing.orders.labels.delivery")}
              </span>
              <span>{formatPeriod(o)}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-700">
                {o.hasOwnVehicle
                  ? t("marketing.orders.labels.pickupTime")
                  : t("marketing.orders.labels.deliveryTime")}
              </span>
              <span>{formatTimeSlot(o)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            {/* <MapPin className="size-4 text-gray-400" /> */}
            <span className="font-medium text-gray-700">
              {t("marketing.orders.labels.deliveryLocation")}
            </span>
            <span className="truncate">
              {[
                formatLocationName(o.deliveryTehsil),
                formatLocationName(o.deliveryDistrict),
                formatLocationName(o.deliveryProvince),
              ]
                .filter(Boolean)
                .join(", ")}
            </span>
          </div>
          {o.mapUrl && (
            <div className="flex items-center gap-3">
              <Button
                className="h-8 px-3"
                size="sm"
                variant="outline"
                onClick={() =>
                  window.open(
                    o.mapUrl as string,
                    "_blank",
                    "noopener,noreferrer"
                  )
                }
              >
                {t("marketing.orders.actions.viewOnMaps")}
              </Button>
            </div>
          )}
          <div>
            <Badge
              variant="secondary"
              className={
                o.hasOwnVehicle
                  ? "border-sky-200 bg-sky-100 text-sky-800"
                  : "border-amber-200 bg-amber-100 text-amber-800"
              }
            >
              {o.hasOwnVehicle
                ? t("marketing.orders.badges.transportProvided")
                : t("marketing.orders.badges.needTransport")}
            </Badge>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button
            className="flex-1 border-green-200 bg-green-50 font-medium text-green-700 shadow-sm transition-all duration-200 hover:border-green-300 hover:bg-green-100 hover:text-green-800"
            variant="outline"
            onClick={() => {
              if (!isActionsDisabled) onPostOffer?.(o.id)
            }}
          >
            <Send className="mr-2 size-4" />
            {t("marketing.orders.actions.sendOffer")}
          </Button>
          <Button
            className="flex-1 border-gray-300 text-gray-700 transition-all duration-200 hover:border-gray-400 hover:bg-gray-50"
            variant="outline"
            onClick={() => {
              if (!isActionsDisabled) onViewDetails?.(o.id)
            }}
          >
            {t("marketing.orders.actions.viewDetails")}
          </Button>
        </div>
      </div>
    </Card>
  )
}
