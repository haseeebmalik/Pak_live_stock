"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Calendar, Clock, MapPin, Package } from "lucide-react"

import { formatTimeRange } from "@/lib/buyerStatusAndDateUtils"
import {
  getSellerStatusColor,
  getSellerStatusLabel,
} from "@/lib/sellerStatusAndDateUtils"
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
  totalContractValue: string
  timeSlot: { startTime: string; endTime: string; timezone?: string }
  status: string
  bidsCount: number
  ordersGenerated: number
  nextDelivery: string
  createdAt: string
  expiresAt?: string
  expiresAtIso?: string
}

export function SellerContractListItem({
  productType,
  subtype,
  quantity,
  buyerLocation,
  deliveryFrequency,
  period,
  pricePerUnit,
  totalContractValue,
  timeSlot,
  status,
  ordersGenerated,
  nextDelivery,
  createdAt,
  expiresAt,
}: SellerContractListItemProps) {
  const statusColor = getSellerStatusColor(status)
  const statusLabel = getSellerStatusLabel(status)

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">
              {productType} - {subtype}
            </CardTitle>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Package className="size-4" />
                {quantity}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="size-4" />
                {buyerLocation}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="size-4" />
                {deliveryFrequency} • {period}
              </span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge className={statusColor}>{statusLabel}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="size-4 text-muted-foreground" />
              <span className="font-medium">Next Delivery:</span>
              <span>{formatDateConsistent(nextDelivery)}</span>
            </div>
            <div className="text-sm">
              <span className="font-medium">Orders Generated:</span>
              <span className="ml-1">{ordersGenerated}</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm">
              <span className="font-medium">Price per Unit:</span>
              <div className="text-lg font-semibold text-green-600">
                {pricePerUnit}
              </div>
            </div>
            <div className="text-sm">
              <span className="font-medium">Total Contract Value:</span>
              <div className="text-lg font-semibold text-green-600">
                {totalContractValue}
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              <span>
                Time Slot:{" "}
                {formatTimeRange(
                  timeSlot.startTime,
                  timeSlot.endTime,
                  timeSlot.timezone
                )}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">
              <div>Created: {formatDateConsistent(createdAt)}</div>
              {expiresAt && (
                <div>Expires: {formatDateConsistent(expiresAt)}</div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          {status === "PENDING_BID" && (
            <Button className="flex-1" size="sm">
              Place Bid
            </Button>
          )}
          {status === "ACTIVE" && (
            <Button className="flex-1" size="sm" variant="outline">
              Manage Contract
            </Button>
          )}
          {status === "PAUSED" && (
            <Button className="flex-1" size="sm">
              Resume Contract
            </Button>
          )}
          <Button size="sm" variant="outline">
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
