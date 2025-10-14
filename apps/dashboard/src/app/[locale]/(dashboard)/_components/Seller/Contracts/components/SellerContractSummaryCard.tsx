"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Separator } from "@package/ui/separator"
import {
  AlertCircle,
  Bell,
  Calendar,
  Clock,
  DollarSign,
  MapPin,
  Package,
  TrendingUp,
} from "lucide-react"

import type { SellerContract } from "@package/utils"

import { formatTimeSlot } from "@/lib/sellerStatusAndDateUtils/dateUtils"

export function SellerContractSummaryCard({
  contract,
  displayQuantity,
  displayPricePerUnit,
  formattedPeriod,
  nextDeliveryDisplay,
  onViewBid,
  className,
}: {
  contract: SellerContract
  displayQuantity: string
  displayPricePerUnit: string
  formattedPeriod: string
  nextDeliveryDisplay: string
  onViewBid: () => void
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
                  The buyer has sent a counter offer against your bid. Review
                  the details and respond accordingly.
                </p>
                <Button
                  className="mt-2 bg-orange-600 text-white hover:bg-orange-700"
                  size="sm"
                  onClick={onViewBid}
                >
                  <AlertCircle className="mr-2 size-4" />
                  Review Counter Offer
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {contract.status !== "PENDING_BID" &&
            contract.status !== "BID_SENT" &&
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
