/* eslint-disable import/order, no-nested-ternary */
"use client"

import { useTranslation } from "react-i18next"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  BUYER_SERVICE_FEE,
  getUnitFor,
  normalizeQuantityToProperUnits,
  parseQuantity,
} from "@package/utils"
import { CalendarDays, Eye, Package } from "lucide-react"
import { useRouter } from "next/navigation"

import type { $Enums } from "@package/db"

import { useLocale } from "@/hooks/useLocale"
import { formatDate, formatTimeRange } from "@/lib/buyerStatusAndDateUtils"
import {
  getSellerOrderDisplayStatus,
  type SellerOrderStatus,
  shouldShowSellerPriceInfo,
} from "@/lib/sellerStatusAndDateUtils"
import { formatLocationName } from "@/lib/sellerStatusAndDateUtils/dateUtils"
import { formatSellerCurrency } from "@/lib/sellerStatusAndDateUtils/statusUtils"

interface SellerOrderListItemProps {
  id: string
  productType: string
  quantity: string
  status: $Enums.OrderStatus
  totalAmount: string
  /** Buyer service fee from order (null if not set). Used to show total = totalAmount + fee like order detail. */
  buyerServiceFee?: number | null
  /** True if free order (no buyer fee). */
  noBuyerFee?: boolean | null
  deliveryDate: string
  deliveryTimeSlot?: { startTime: string; endTime: string; timezone: string }
  buyerName: string
  buyerLocation: string
  deliveryTehsil?: string
  deliveryDistrict?: string
  deliveryProvince?: string

  // Offer-related props for seller experience
  myOfferStatus?: string
  offerExpiresAt?: string
  expiresAt?: string

  // Transport information
  hasOwnVehicle?: boolean
}

export function SellerOrderListItem({
  id,
  productType,
  quantity,
  status,
  hasOwnVehicle,
  totalAmount,
  buyerServiceFee,
  noBuyerFee,
  deliveryDate,
  deliveryTimeSlot,
  buyerName,
  buyerLocation,
  deliveryTehsil,
  deliveryDistrict,
  deliveryProvince,
  myOfferStatus = "NO_OFFER",
  offerExpiresAt,
  expiresAt,
}: SellerOrderListItemProps) {
  const { t } = useTranslation("dashboard")
  const router = useRouter()
  const { locale } = useLocale()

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
  const finalUnit =
    normalizedQuantity.unit ||
    getUnitFor(productType as "EGG" | "CHICKEN" | "MILK")
  // Format unit for display (convert "liter" to "L" for consistency)
  const displayUnit = finalUnit === "liter" ? "L" : finalUnit
  const displayQuantity = `${normalizedQuantity.value} ${displayUnit}`

  const formattedLocation =
    [
      formatLocationName(deliveryTehsil),
      formatLocationName(deliveryDistrict),
      formatLocationName(deliveryProvince),
    ]
      .filter(Boolean)
      .join(", ") || buyerLocation

  const handleViewDetails = () => {
    router.push(`/${locale}/seller/orders/${id}`)
  }

  // Total including buyer fee (same logic as order detail ProductDetailsCard)
  // Free order: noBuyerFee true OR buyerServiceFee 0 → fee 0; else use buyerServiceFee from order or fallback to BUYER_SERVICE_FEE
  const effectiveFee =
    noBuyerFee === true ||
    (buyerServiceFee !== undefined &&
      buyerServiceFee !== null &&
      Number.isFinite(buyerServiceFee) &&
      buyerServiceFee === 0)
      ? 0
      : buyerServiceFee !== undefined &&
          buyerServiceFee !== null &&
          Number.isFinite(buyerServiceFee)
        ? buyerServiceFee
        : BUYER_SERVICE_FEE
  const baseTotal = Number(String(totalAmount).replace(/[^0-9.-]/g, "")) || 0
  const totalWithFee = baseTotal + effectiveFee

  const renderTotalAmount = () => {
    if (shouldShowSellerPriceInfo(status as SellerOrderStatus, expiresAt)) {
      return (
        <p className="text-lg font-bold">
          {formatSellerCurrency(totalWithFee.toString())}
        </p>
      )
    }
    return null
  }

  // Get the offer-aware status for display using the new comprehensive function
  const getDisplayStatus = () => {
    // Create a mock order object for the new display status function
    const orderForStatus = {
      id,
      status,
      hasOwnVehicle,
      myOfferStatus: myOfferStatus as
        | "NO_OFFER"
        | "OFFER_SENT"
        | "OFFER_PENDING"
        | "OFFER_ACCEPTED"
        | "OFFER_REJECTED"
        | "OFFER_COUNTERED"
        | "OFFER_EXPIRED"
        | "OFFER_WITHDRAWN",

      offerExpiresAt,
      expiresAt,
      createdAt: new Date().toISOString(), // Mock creation date
    }

    return getSellerOrderDisplayStatus(orderForStatus)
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
              <Badge
                className={`shrink-0 text-xs ${getDisplayStatus().className}`}
              >
                {t(
                  `sellerOrderListItem.status.${getDisplayStatus().labelKey}`,
                  {
                    defaultValue: getDisplayStatus().label,
                  }
                )}
              </Badge>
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
                      ? t("sellerOrderListItem.pickUp")
                      : t("sellerOrderListItem.delivery")}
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
          </div>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 pt-0">
        {/* Key info - same structure as buyer order list item */}
        <div className="mb-3 flex flex-col gap-2">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-medium">
              {t("orderListItem.transport")}
            </span>
            <span className="text-sm text-muted-foreground">
              {hasOwnVehicle
                ? t("orderListItem.buyerProvidingTransport")
                : t("orderListItem.needTransport")}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-medium">
              {t("sellerOrderListItem.buyer")}
            </span>
            <span className="text-sm text-muted-foreground">{buyerName}</span>
          </div>
          {(deliveryTehsil || deliveryDistrict || deliveryProvince) && (
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium">
                {t("orderListItem.location")}
              </span>
              <span className="text-sm text-muted-foreground" dir="ltr">
                {formattedLocation}
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons - same wrapper as buyer */}
        <div className="mt-4 flex gap-2">
          <Button
            className="w-full sm:w-auto"
            size="sm"
            variant="outline"
            onClick={handleViewDetails}
          >
            <Eye className="mr-2 size-4" />
            {t("sellerOrderListItem.viewDetails")}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
