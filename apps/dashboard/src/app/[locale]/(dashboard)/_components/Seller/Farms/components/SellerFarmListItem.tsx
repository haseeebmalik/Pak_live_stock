"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"

import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"

interface SellerFarmListItemProps {
  id: string
  name: string
  type: string
  subType: string | null
  isVerified: boolean
  totalCapacity: string
  currentSellingCapacity: string
  totalOrders: number
  activeContracts: number
  location: string
  createdAt: string
  status: string
  // Additional fields passed from parent
  averageOrderValue: string
  capacityUtilization: number
  ordersCompleted30d: number
  revenue30d: string
  lastOrderDate: string | null
}

export function SellerFarmListItem({
  name,
  type,
  subType,
  isVerified,
  totalCapacity,
  currentSellingCapacity,
  totalOrders,
  activeContracts,
  location,
  createdAt,
  status,
}: SellerFarmListItemProps) {
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{name}</CardTitle>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>
                {type} - {subType}
              </span>
              <span>{location}</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge variant={isVerified ? "default" : "secondary"}>
              {isVerified ? "Verified" : "Pending"}
            </Badge>
            <Badge variant="outline">{status}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="mb-4 grid grid-cols-2 gap-4">
          <div className="text-sm">
            <span className="font-medium">Capacity:</span>{" "}
            {currentSellingCapacity}/{totalCapacity}
          </div>
          <div className="text-sm">
            <span className="font-medium">Orders:</span> {totalOrders}
          </div>
          <div className="text-sm">
            <span className="font-medium">Contracts:</span> {activeContracts}
          </div>
          <div className="text-sm">
            <span className="font-medium">Created:</span>{" "}
            {formatDateConsistent(createdAt)}
          </div>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline">
            View Details
          </Button>
          <Button size="sm">Manage</Button>
        </div>
      </CardContent>
    </Card>
  )
}
