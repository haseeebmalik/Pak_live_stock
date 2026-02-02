/* eslint-disable import/order, sort-imports */
"use client"

import { useTranslation } from "react-i18next"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Separator } from "@package/ui/separator"
import { EGG_SIZE_LABELS, EGG_SIZE_WEIGHTS, type EggSize } from "@package/utils"
import {
  Calendar,
  Clock,
  DollarSign,
  MapPin,
  Package,
  TrendingUp,
  Weight,
} from "lucide-react"

import type { ContractDetails } from "@/lib/mock/contracts"

import {
  formatDate,
  formatDateTime,
  formatTimeRange,
  getContractExpirationBanner,
} from "@/lib/buyerStatusAndDateUtils"

export function ContractInfoCard({ contract }: { contract: ContractDetails }) {
  const { t } = useTranslation("dashboard")
  // Centralized formatting for period and nextDelivery
  const formattedPeriod = (() => {
    const m = (contract.period || "").match(
      /^(\d{4}-\d{2}-\d{2})\s*→\s*(\d{4}-\d{2}-\d{2})$/
    )
    if (!m) return contract.period
    const [, start, end] = m
    return `${formatDate(start)} → ${formatDate(end)}`
  })()

  const formattedNextDelivery = (() => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(contract.nextDelivery || "")) {
      return formatDate(contract.nextDelivery as string)
    }
    return contract.nextDelivery
  })()

  return (
    <Card className="group relative overflow-hidden border-l-4 border-l-primary/20 transition-all duration-200 hover:shadow-lg">
      {/* Background wash */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/60 via-slate-50/30 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-blue-100/15 to-slate-100/20" />

      <CardHeader className="relative z-10">
        <CardTitle className="flex items-center gap-3">
          <Package className="size-5 shrink-0 text-primary" />
          <span className="truncate text-base font-semibold sm:text-lg">
            {contract.productType} • {contract.quantity}
            <span className="ml-2 align-middle text-xs font-medium text-muted-foreground">
              (per order)
            </span>
          </span>
        </CardTitle>
      </CardHeader>

      <CardContent className="relative z-10 space-y-6">
        {/* Weight Range Section - Only for Chicken/Egg products */}
        {contract.productType === "CHICKEN" &&
          contract.weightRangeInKgPerUnit && (
            <div className="rounded-lg border-l-4 border-l-orange-200 bg-orange-50/50 p-4">
              <div className="mb-2 flex items-center gap-2">
                <Weight className="size-4 text-orange-600" />
                <h4 className="font-semibold text-orange-800">
                  Chicken Weight Specification
                </h4>
              </div>
              <div className="mb-2 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-sm font-medium text-orange-800">
                  <Weight className="size-3" />
                  {contract.weightRangeInKgPerUnit} kg
                </span>
                <span className="text-sm font-medium text-orange-700">
                  per chicken
                </span>
              </div>
            </div>
          )}
        {contract.productType === "EGG" && contract.eggSize && (
          <div className="rounded-lg border-l-4 border-l-amber-200 bg-amber-50/50 p-4">
            <div className="mb-2 flex items-center gap-2">
              <Weight className="size-4 text-amber-600" />
              <h4 className="font-semibold text-amber-800">
                Egg Size Specification
              </h4>
            </div>
            <div className="mb-2 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-800">
                <Weight className="size-3" />
                {(() => {
                  const eggSizeKey = contract.eggSize as unknown as EggSize
                  return `${EGG_SIZE_LABELS[eggSizeKey]} (${EGG_SIZE_WEIGHTS[eggSizeKey]})`
                })()}
              </span>
              <span className="text-sm font-medium text-amber-700">
                per egg
              </span>
            </div>
          </div>
        )}

        {contract.productType === "EGG" && (
          <div className="rounded-lg border bg-amber-50/30 p-3">
            <div className="mb-1 text-xs font-medium uppercase tracking-wider text-amber-700">
              Egg Category / Subtype
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {contract.eggCategory && (
                <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                  {contract.eggCategory === "TABLE_EGGS"
                    ? "Table Eggs"
                    : "Hatching Eggs"}
                </span>
              )}
              {(contract as { eggSubtype?: string }).eggSubtype && (
                <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                  {(contract as { eggSubtype?: string }).eggSubtype}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Expiration banner */}
        {(() => {
          const banner = getContractExpirationBanner(
            contract.status,
            contract.expiresAt,
            contract.expiresAtIso
          )
          if (!banner) return null
          return (
            <div
              className={`rounded-md border px-3 py-2 text-xs ${banner.bannerClass}`}
            >
              {banner.label}{" "}
              {formatDateTime(contract.expiresAtIso ?? contract.expiresAt)}
            </div>
          )
        })()}

        {/* Key Information Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Pricing Information - Only show for confirmed contracts */}
          {contract.status !== "CONTRACT_PENDING" &&
            contract.status !== "CONTRACT_EXPIRED" && (
              <div className="space-y-3">
                <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <DollarSign className="size-4" />
                  Pricing Details
                </h4>
                <div className="space-y-2 text-sm text-muted-foreground">
                  {contract.pricePerUnit && (
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Price per unit:</span>
                      <span className="font-semibold text-foreground">
                        {contract.pricePerUnit}
                      </span>
                    </div>
                  )}
                  {contract.totalOrderValue && (
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Order Value:</span>
                      <span className="font-semibold text-foreground">
                        {contract.totalOrderValue}
                      </span>
                    </div>
                  )}
                  {contract.totalContractValue && (
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Total Contract:</span>
                      <span className="text-lg font-semibold text-foreground">
                        {contract.totalContractValue}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

          {/* Delivery Information */}
          <div className="space-y-3">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Calendar className="size-4" />
              Delivery Schedule
            </h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Clock className="size-4" />
                <span className="font-medium">Frequency:</span>
                <span className="text-foreground">
                  {contract.deliveryFrequency}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="size-4" />
                <span className="font-medium">Time Slot:</span>
                <span className="text-foreground">
                  {(() => {
                    const m = (contract.timeSlot || "").match(
                      /^(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})(?:\s+([A-Za-z+/_-]+))?$/
                    )
                    if (!m) return contract.timeSlot
                    const [start, end] = m
                    return formatTimeRange(start, end)
                  })()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="size-4" />
                <span className="font-medium">Period:</span>
                <span className="text-foreground">{formattedPeriod}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="size-4" />
                <span className="font-medium">Next Delivery:</span>
                <span className="text-foreground">{formattedNextDelivery}</span>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Additional Information */}
        <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
          <div className="flex items-center gap-2">
            <MapPin className="size-4 text-muted-foreground" />
            <span className="font-medium">{t("orderListItem.transport")}</span>
            <span className="text-foreground">
              {contract.hasOwnVehicle
                ? t("orderListItem.ownVehicle")
                : t("orderListItem.needTransport")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className="size-4 text-muted-foreground" />
            <span className="font-medium">Orders Generated:</span>
            <span className="font-semibold text-foreground">
              {contract.ordersGenerated}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
