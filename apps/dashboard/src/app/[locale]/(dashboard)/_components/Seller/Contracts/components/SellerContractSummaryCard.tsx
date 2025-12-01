"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Separator } from "@package/ui/separator"
import { EGG_SIZE_LABELS, EGG_SIZE_WEIGHTS } from "@package/utils"
import {
  AlertCircle,
  Bell,
  Calendar,
  Clock,
  DollarSign,
  MapPin,
  Package,
  TrendingUp,
  Weight,
} from "lucide-react"

import type { EggSize, SellerContract } from "@package/utils"

import { formatTimeSlot } from "@/lib/sellerStatusAndDateUtils/dateUtils"

export function SellerContractSummaryCard({
  contract,
  displayQuantity,
  displayPricePerUnit,
  formattedPeriod,
  nextDeliveryDisplay,
  onViewOffer,
  className,
}: {
  contract: SellerContract
  displayQuantity: string
  displayPricePerUnit: string
  formattedPeriod: string
  nextDeliveryDisplay: string
  onViewOffer: () => void
  className?: string
}) {
  return (
    <Card
      className={`group relative overflow-hidden border-l-4 border-l-primary/20 transition-all duration-200 hover:shadow-lg ${
        className ?? ""
      }`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/60 via-slate-50/30 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-blue-100/15 to-slate-100/20" />

      <CardHeader className="relative z-10">
        <CardTitle className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <Package className="size-5 shrink-0 text-primary" />
              <span className="truncate text-base font-semibold sm:text-lg">
                {contract.productType} • {displayQuantity}
                <span className="ml-2 align-middle text-xs font-medium text-muted-foreground">
                  (per order)
                </span>
              </span>
            </div>
          </div>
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
        {contract.productType === "EGG" &&
          (contract as { eggSize?: EggSize }).eggSize && (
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
                    const eggSizeKey = (contract as { eggSize: EggSize })
                      .eggSize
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
              {(contract as { eggCategory?: "TABLE_EGGS" | "HATCHING_EGGS" })
                .eggCategory && (
                <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                  {(
                    contract as { eggCategory?: "TABLE_EGGS" | "HATCHING_EGGS" }
                  ).eggCategory === "TABLE_EGGS"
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

        {contract.status === "BUYER_COUNTER" && (
          <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
            <div className="flex items-start gap-3">
              <div className="shrink-0">
                <Bell className="size-5 text-orange-600" />
              </div>
              <div className="flex-1">
                <h4 className="mb-1 text-sm font-semibold text-orange-900">
                  Buyer Counter Offer Received
                </h4>
                <p className="text-sm text-orange-700">
                  The buyer has sent a counter offer against your offer. Review
                  the details and respond accordingly.
                </p>
                <Button
                  className="mt-2 bg-orange-600 text-white hover:bg-orange-700"
                  size="sm"
                  onClick={onViewOffer}
                >
                  <AlertCircle className="mr-2 size-4" />
                  Review Counter Offer
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {contract.status !== "PENDING_OFFER" &&
            contract.status !== "OFFER_SENT" &&
            contract.status !== "BUYER_COUNTER" && (
              <div className="space-y-3">
                <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <DollarSign className="size-4" />
                  Pricing Details
                </h4>
                <div className="space-y-2 text-sm text-muted-foreground">
                  {displayPricePerUnit && (
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Price per unit:</span>
                      <span className="font-semibold text-foreground">
                        {displayPricePerUnit}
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
                  {formatTimeSlot(contract.timeSlot)}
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
                <span className="text-foreground">{nextDeliveryDisplay}</span>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-1 gap-4 text-sm lg:grid-cols-2">
          <div className="flex items-center gap-2">
            <MapPin className="size-4 text-muted-foreground" />
            <span className="font-medium">Transport:</span>
            <span className="text-foreground">
              {contract.hasOwnVehicle
                ? "Buyer provides transport"
                : "Seller provides transport"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className="size-4 text-muted-foreground" />
            <span className="font-medium">Orders Generated:</span>
            <span className="font-semibold text-foreground">
              {contract.ordersGenerated}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="size-4 text-muted-foreground" />
            <span className="font-medium">Buyer:</span>
            <span className="text-foreground">{contract.buyerName}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
