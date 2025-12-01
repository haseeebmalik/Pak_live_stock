"use client"

import { useMemo } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Calendar, Clock, Eye, Package, TrendingUp } from "lucide-react"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"
import { formatTimeRange } from "@/lib/buyerStatusAndDateUtils"
import {
  getSellerContractStatusDisplay,
  type SellerContractListItem as SellerContractListItemType,
} from "@/lib/mock/seller/contracts"
import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"

interface SellerContractListItemProps {
  id: string
  productType: string
  subtype: string
  quantity: string
  buyerLocation: string
  deliveryFrequency: string
  period: string
  pricePerUnit: string
  totalOrderValue?: string
  totalContractValue: string
  timeSlot: { startTime: string; endTime: string; timezone?: string }
  status: string
  offersCount: number
  ordersGenerated: number
  nextDelivery: string
  createdAt: string
  expiresAt?: string
  expiresAtIso?: string
}

export function SellerContractListItem({
  id,
  productType,
  quantity,
  deliveryFrequency,
  period,
  totalContractValue,
  timeSlot,
  status,
  ordersGenerated,
  nextDelivery,
}: SellerContractListItemProps) {
  const router = useRouter()
  const { locale } = useLocale()
  type SellerStatus = SellerContractListItemType["status"]
  const normalizedStatus =
    status === "PENDING_OFFER" ? "OFFER_SENT" : (status as SellerStatus)
  const statusDisplay = getSellerContractStatusDisplay(normalizedStatus)

  const nextDeliveryDisplay = useMemo(() => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(nextDelivery)) {
      return formatDateConsistent(nextDelivery)
    }
    return nextDelivery
  }, [nextDelivery])

  // Seller side: no expiry banner required

  const renderTotalValue = () => {
    if (totalContractValue && (status === "ACTIVE" || status === "PAUSED")) {
      return <p className="text-lg font-bold">{totalContractValue}</p>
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
              <Badge className={`shrink-0 text-xs ${statusDisplay.className}`}>
                {statusDisplay.label}
              </Badge>
            </div>
            <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:gap-4 sm:text-sm">
              <div className="flex items-center gap-1">
                <Package className="size-3 sm:size-4" />
                <span className="truncate">
                  {productType} • {quantity}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <TrendingUp className="size-3 sm:size-4" />
                <span className="truncate">{ordersGenerated} orders</span>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            {renderTotalValue()}
          </div>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 pt-0">
        {/* Schedule Information - Enhanced Display */}
        <div className="mb-3 space-y-3">
          <div className="rounded-lg border border-green-100 bg-green-50/50 p-3">
            <div className="mb-2 flex items-center gap-2">
              <Clock className="size-4 text-green-600" />
              <span className="text-sm font-medium text-green-900">
                Delivery Schedule
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-green-800">
                <span className="font-medium">Frequency:</span>
                <span>{deliveryFrequency}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-green-800">
                <span className="font-medium">Time Slot:</span>
                <span>
                  {formatTimeRange(
                    timeSlot.startTime,
                    timeSlot.endTime
                    // timeSlot.timezone
                  )}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-green-800">
                <span className="font-medium">Period:</span>
                <span>{period}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-green-800">
                <Calendar className="size-4" />
                <span className="font-medium">Next Delivery:</span>
                <span>{nextDeliveryDisplay}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-4 flex justify-start">
          <Button
            className="text-xs sm:text-sm"
            size="sm"
            variant="outline"
            onClick={() => router.push(`/${locale}/seller/contracts/${id}`)}
          >
            <Eye className="mr-2 size-4" />
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
