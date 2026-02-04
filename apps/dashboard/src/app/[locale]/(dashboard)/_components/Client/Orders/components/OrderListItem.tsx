/* eslint-disable import/order, sort-imports, react/jsx-sort-props, no-nested-ternary, max-lines */
"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  BUYER_SERVICE_FEE,
  formatCurrency,
  getUnitFor,
  normalizeQuantityToProperUnits,
  parseQuantity,
} from "@package/utils"
import { Bell, CalendarDays, Package } from "lucide-react"

import type { $Enums } from "@package/db"

import {
  formatDate,
  formatDateTime,
  formatTimeRange,
  getEffectiveOrderStatus,
  getOrderBadgeClass,
  getOrderExpirationBanner,
  isOrderPendingWithOffers,
  shouldShowPriceInfo,
} from "@/lib/buyerStatusAndDateUtils"
import { formatLocationName } from "@/lib/sellerStatusAndDateUtils/dateUtils"

import { OrderActionButtons } from "./OrderActionButtons"

export type OrderListItemProps = {
  id: string
  productType: $Enums.FarmType
  quantity: string
  totalAmount: string
  /** Buyer service fee from order (null if not set). Used to show total = totalAmount + fee like order detail. */
  buyerServiceFee?: number | null
  /** True if free order (no buyer fee). */
  noBuyerFee?: boolean | null
  status: $Enums.OrderStatus
  deliveryDate?: string
  deliveryTimeSlot?: { startTime: string; endTime: string; timezone: string }
  /** From order (DB): true = buyer provides transport (pick-up), false = needs delivery. Used for transport status label. */
  hasOwnVehicle?: boolean
  expiresAt?: string
  isRecurringOrder?: boolean
  autoConfirmAtIso?: string
  // Transport provider information
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  // Offer information from API
  activeOffersCount?: number
  // Delivery address information
  deliveryLocation?: string
  deliveryProvince?: string
  deliveryDistrict?: string
  deliveryTehsil?: string
}

export function OrderListItem({
  id,
  productType,
  quantity,
  totalAmount,
  buyerServiceFee,
  noBuyerFee,
  status,
  deliveryDate,
  deliveryTimeSlot,
  hasOwnVehicle,
  expiresAt,
  isRecurringOrder,
  autoConfirmAtIso,
  activeOffersCount = 0,
  deliveryProvince,
  deliveryDistrict,
  deliveryTehsil,
}: OrderListItemProps) {
  const { t } = useTranslation("dashboard")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Use centralized status resolution
  const effectiveStatus = getEffectiveOrderStatus(status, expiresAt, {
    isRecurringOrder,
    autoConfirmAtIso,
  })

  // Use offers count from API
  const effectiveActiveOffersCount = activeOffersCount

  // Normalize quantity display to proper units
  const { value: qtyValue, unit: qtyUnit } = parseQuantity(quantity)
  const normalizedQuantity = normalizeQuantityToProperUnits(
    productType as "EGG" | "CHICKEN" | "MILK",
    {
      value: qtyValue,
      unit: qtyUnit,
    }
  )
  // Ensure unit is always present - use default unit for product type if missing
  // For display, use "L" for milk instead of "liter" to match the original design
  const finalUnit =
    normalizedQuantity.unit ||
    (productType === "MILK"
      ? "L"
      : getUnitFor(productType as "EGG" | "CHICKEN" | "MILK"))
  // Format unit for display (convert "liter" to "L" for consistency)
  const displayUnit = finalUnit === "liter" ? "L" : finalUnit
  const displayQuantity = `${normalizedQuantity.value} ${displayUnit}`

  // Total including buyer fee: free orders (noBuyerFee or buyerServiceFee === 0) never add fee
  const isFreeOrder =
    noBuyerFee === true ||
    (buyerServiceFee !== undefined &&
      buyerServiceFee !== null &&
      Number(buyerServiceFee) === 0)
  const effectiveFee = isFreeOrder
    ? 0
    : buyerServiceFee !== undefined &&
        buyerServiceFee !== null &&
        Number.isFinite(buyerServiceFee)
      ? buyerServiceFee
      : BUYER_SERVICE_FEE
  const baseTotal = Number(String(totalAmount).replace(/[^0-9.-]/g, "")) || 0
  const totalWithFee = baseTotal + effectiveFee

  const renderTotalAmount = () => {
    if (shouldShowPriceInfo(effectiveStatus, expiresAt)) {
      return (
        <p className="text-lg font-bold">
          {formatCurrency(totalWithFee.toString())}
        </p>
      )
    }
    return null
  }

  return (
    <Card className="group relative overflow-hidden border-l-4 border-l-primary/20 transition-all duration-200 hover:shadow-lg">
      {/* Background wash */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/60 via-slate-50/30 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-blue-100/15 to-slate-100/20" />

      {/* Mobile-optimized header */}
      <CardHeader className="relative z-10 pb-2 sm:pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center gap-2">
              <CardTitle className="truncate text-base sm:text-lg">
                {id}
              </CardTitle>
              {!(
                mounted &&
                isOrderPendingWithOffers(
                  effectiveStatus,
                  effectiveActiveOffersCount
                )
              ) && (
                <Badge
                  className={`shrink-0 text-xs ${getOrderBadgeClass(effectiveStatus)}`}
                >
                  {t(`orderListItem.status.${effectiveStatus}`)}
                </Badge>
              )}
            </div>
            <div className="flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-start sm:gap-4 sm:text-sm">
              <div className="flex items-center gap-1">
                <Package className="size-4 shrink-0" />
                <span className="truncate">
                  {t(`orderListItem.productType.${productType}`, {
                    defaultValue: productType,
                  })}{" "}
                  • {displayQuantity}
                </span>
              </div>
              {deliveryDate && (
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-sm font-medium text-foreground">
                    {hasOwnVehicle
                      ? t("orderListItem.pickUp")
                      : t("orderListItem.delivery")}
                  </span>
                  <span
                    className="inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap text-muted-foreground"
                    dir="ltr"
                  >
                    <CalendarDays className="size-4 shrink-0" />
                    {formatDate(deliveryDate)}
                    {deliveryTimeSlot && (
                      <>
                        <span aria-hidden>•</span>
                        {formatTimeRange(
                          deliveryTimeSlot.startTime,
                          deliveryTimeSlot.endTime
                        )}
                      </>
                    )}
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            {renderTotalAmount()}
            {mounted &&
              isOrderPendingWithOffers(
                effectiveStatus,
                effectiveActiveOffersCount
              ) && (
                <span className="inline-flex items-center gap-1.5 rounded bg-green-200 px-2.5 py-0.5 text-[12px] font-semibold text-green-900 ring-1 ring-green-300">
                  <Bell className="size-3" />
                  {t("orderListItem.offer", {
                    count: effectiveActiveOffersCount,
                  })}
                </span>
              )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 pt-0">
        {/* Key info - always visible */}
        <div className="mb-3 flex flex-col gap-2">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-medium">
              {t("orderListItem.transport")}
            </span>
            <span className="text-sm text-muted-foreground">
              {hasOwnVehicle
                ? t("orderListItem.ownVehicle")
                : t("orderListItem.needTransport")}
            </span>
          </div>
          {(deliveryProvince || deliveryDistrict || deliveryTehsil) && (
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium">
                {t("orderListItem.location")}
              </span>
              <span className="text-sm text-muted-foreground" dir="ltr">
                {[
                  formatLocationName(deliveryTehsil),
                  formatLocationName(deliveryDistrict),
                  formatLocationName(deliveryProvince),
                ]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex gap-2">
          <OrderActionButtons orderId={id} size="sm" />
        </div>

        {/* Expiration banner */}
        <div className="mt-3">
          {(() => {
            const banner = getOrderExpirationBanner(
              status,
              expiresAt,
              expiresAt
            )
            if (!banner) return null
            const time = banner.expiresAt
              ? formatDateTime(banner.expiresAt)
              : "N/A"
            const bannerLabel = banner.isExpired
              ? t("expirationBanner.expiredOrderNotConfirmedBy", { time })
              : t("expirationBanner.urgentOrderExpireBy", { time })
            return (
              <div
                className={`rounded-md border px-3 py-2 text-xs ${banner.bannerClass}`}
              >
                {bannerLabel}
              </div>
            )
          })()}
        </div>
      </CardContent>
    </Card>
  )
}
