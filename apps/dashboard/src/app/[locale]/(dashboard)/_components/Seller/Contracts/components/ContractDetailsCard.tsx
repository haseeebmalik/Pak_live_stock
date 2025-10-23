"use client"

import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { FARM_PRODUCT_TYPES, getUnitFor } from "@package/utils"
import { CalendarDays, Clock, MapPin, Package } from "lucide-react"

import type { FarmProductType } from "@package/utils"

import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"

type ContractDetailsCardProps = {
  contract: {
    id: string
    productType: string
    subtype?: string
    quantityText: string
    buyerName?: string
    deliveryLocation?: string
    deliveryFrequency?: string
    timeSlotText?: string
    periodText?: string
    transportNeeded?: boolean
  }
  className?: string
}

export function ContractDetailsCard({
  contract,
  className,
}: ContractDetailsCardProps) {
  // Mirror order details visuals (emoji + gradient) and quantity/unit rendering
  const productTypeForUnit: FarmProductType | undefined = (
    FARM_PRODUCT_TYPES as readonly string[]
  ).includes(contract.productType)
    ? (contract.productType as FarmProductType)
    : undefined
  const unitLabel = productTypeForUnit ? getUnitFor(productTypeForUnit) : ""

  const getProductIcon = () => {
    switch (contract.productType) {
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
    switch (contract.productType) {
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

  // Extract numeric quantity (e.g., from "2,000 kg/week")
  const qtyMatch = (contract.quantityText || "").match(/\d+[\d,]*/)
  const quantityValue = qtyMatch
    ? parseInt(qtyMatch[0].replace(/,/g, ""), 10)
    : undefined

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="size-5" />
          Contract Details
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        {/* Product Summary (exactly mirrors Seller Order card styling) */}
        <div
          className={`relative overflow-hidden rounded-2xl bg-gradient-to-br p-8 text-center ${getProductColor()} shadow-inner`}
        >
          <div className="absolute inset-0 bg-white/20 backdrop-blur-sm" />
          <div className="relative z-10">
            <div className="mb-3 text-6xl drop-shadow-sm">
              {getProductIcon()}
            </div>
            <div className="space-y-2">
              <p className="text-3xl font-bold tracking-tight text-slate-800">
                {quantityValue?.toLocaleString() ?? contract.quantityText}{" "}
                <span className="text-2xl font-medium text-slate-600">
                  {unitLabel}
                </span>
                <span className="ml-2 align-middle text-sm font-medium text-slate-500">
                  (per order)
                </span>
              </p>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1">
                <span className="text-sm font-medium text-slate-700">
                  {contract.productType}
                </span>
                {contract.subtype && (
                  <>
                    <div className="size-1 rounded-full bg-slate-400" />
                    <span className="text-sm text-slate-600">
                      {contract.subtype}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Information Grid (match order card blocks) */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Contract ID */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200/60 bg-gradient-to-r from-slate-50 to-gray-50 p-4">
            <span className="font-medium text-slate-700">Contract ID</span>
            <span className="ml-2 truncate font-semibold text-slate-800">
              {contract.id}
            </span>
          </div>

          {/* Buyer */}
          {contract.buyerName && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200/60 bg-gradient-to-r from-slate-50 to-gray-50 p-4">
              <span className="font-medium text-slate-700">Buyer</span>
              <span className="ml-2 truncate font-semibold text-slate-800">
                {contract.buyerName}
              </span>
            </div>
          )}

          {/* Contract Period: Start and End */}
          <div className="rounded-xl border border-blue-200/60 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white p-2 shadow-sm">
                <CalendarDays className="size-4 text-blue-600" />
              </div>
              <span className="font-medium text-blue-700">Period</span>
            </div>
            <div className="mt-2 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-lg bg-white/70 px-3 py-2">
                <span className="text-blue-700">Start</span>
                <span className="font-semibold text-blue-900">
                  {(() => {
                    const raw = contract.periodText || ""
                    const start = raw.split("→")[0]?.trim() || ""
                    return start ? formatDateConsistent(start) : "-"
                  })()}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-white/70 px-3 py-2">
                <span className="text-blue-700">End</span>
                <span className="font-semibold text-blue-900">
                  {(() => {
                    const raw = contract.periodText || ""
                    const end = raw.split("→")[1]?.trim() || ""
                    return end ? formatDateConsistent(end) : "-"
                  })()}
                </span>
              </div>
            </div>
          </div>

          {/* Time Slot */}
          <div className="flex items-center justify-between rounded-xl border border-green-200/60 bg-gradient-to-r from-green-50 to-emerald-50 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white p-2 shadow-sm">
                <Clock className="size-4 text-green-600" />
              </div>
              <span className="font-medium text-green-700">Time Slot</span>
            </div>
            <Badge
              className="border-green-200 bg-white/80 font-medium text-green-700"
              variant="outline"
            >
              {contract.timeSlotText || "Flexible"}
            </Badge>
          </div>

          {/* Transport */}
          {typeof contract.transportNeeded === "boolean" && (
            <div className="flex items-center justify-between rounded-xl border border-amber-200/60 bg-gradient-to-r from-amber-50 to-orange-50 p-4">
              <span className="font-medium text-amber-700">Transport</span>
              <span className="font-semibold text-amber-800">
                {contract.transportNeeded ? "Needed" : "Buyer arranges"}
              </span>
            </div>
          )}

          {/* Frequency */}
          {contract.deliveryFrequency && (
            <div className="flex items-center justify-between rounded-xl border border-amber-200/60 bg-gradient-to-r from-amber-50 to-orange-50 p-4">
              <span className="font-medium text-amber-700">Frequency</span>
              <span className="font-semibold text-amber-800">
                {contract.deliveryFrequency}
              </span>
            </div>
          )}

          {/* Location */}
          {contract.deliveryLocation && (
            <div className="flex items-start justify-between rounded-xl border border-purple-200/60 bg-gradient-to-r from-purple-50 to-pink-50 p-4 md:col-span-2">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-white p-2 shadow-sm">
                  <MapPin className="size-4 text-purple-600" />
                </div>
                <span className="font-medium text-purple-700">Address</span>
              </div>
              <div className="max-w-[60%] text-right">
                <span className="break-words text-sm font-medium leading-snug text-purple-800">
                  {contract.deliveryLocation}
                </span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
