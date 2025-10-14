"use client"

import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Progress } from "@package/ui/progress"
import {
  BarChart3,
  Calendar,
  DollarSign,
  Package,
  Star,
  TrendingUp,
  Users,
} from "lucide-react"

interface FarmMetricsCardProps {
  totalOrders: number
  totalRevenue: number
  averageOrderValue: number
  averageRating: number
  ordersThisMonth: number
  capacityUtilization: number
  lastOrderDate: string | null
  totalContracts: number
  className?: string
}

export function FarmMetricsCard({
  totalOrders,
  totalRevenue,
  averageOrderValue,
  averageRating,
  ordersThisMonth,
  capacityUtilization,
  lastOrderDate,
  totalContracts,
  className = "",
}: FarmMetricsCardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Never"
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  const getCapacityColor = (utilization: number) => {
    if (utilization >= 80) return "text-green-600"
    if (utilization >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getCapacityStatus = (utilization: number) => {
    if (utilization >= 80) return "Excellent"
    if (utilization >= 60) return "Good"
    return "Needs Attention"
  }

  const getCapacityBadgeVariant = (utilization: number) => {
    if (utilization >= 80) return "border-green-200 text-green-700"
    if (utilization >= 60) return "border-yellow-200 text-yellow-700"
    return "border-red-200 text-red-700"
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="size-5" />
          Performance Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-lg bg-blue-50 p-4 text-center">
            <div className="mb-2 flex items-center justify-center">
              <Package className="size-5 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-blue-600">
              {totalOrders}
            </div>
            <div className="text-sm text-blue-600">Total Orders</div>
          </div>

          <div className="rounded-lg bg-green-50 p-4 text-center">
            <div className="mb-2 flex items-center justify-center">
              <DollarSign className="size-5 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(totalRevenue)}
            </div>
            <div className="text-sm text-green-600">Total Revenue</div>
          </div>

          <div className="rounded-lg bg-yellow-50 p-4 text-center">
            <div className="mb-2 flex items-center justify-center">
              <Star className="size-5 text-yellow-600" />
            </div>
            <div className="text-2xl font-bold text-yellow-600">
              {averageRating.toFixed(1)}
            </div>
            <div className="text-sm text-yellow-600">Avg Rating</div>
          </div>

          <div className="rounded-lg bg-purple-50 p-4 text-center">
            <div className="mb-2 flex items-center justify-center">
              <Calendar className="size-5 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-purple-600">
              {ordersThisMonth}
            </div>
            <div className="text-sm text-purple-600">This Month</div>
          </div>
        </div>

        {/* Detailed Metrics */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">
              Average Order Value
            </span>
            <span className="text-lg font-semibold">
              {formatCurrency(averageOrderValue)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">
              Total Contracts
            </span>
            <span className="text-lg font-semibold">{totalContracts}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">
              Last Order
            </span>
            <span className="text-lg font-semibold">
              {formatDate(lastOrderDate)}
            </span>
          </div>
        </div>

        {/* Capacity Utilization */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">
              Capacity Utilization
            </span>
            <div className="flex items-center gap-2">
              <span
                className={`text-lg font-semibold ${getCapacityColor(capacityUtilization)}`}
              >
                {capacityUtilization}%
              </span>
              <Badge
                className={getCapacityBadgeVariant(capacityUtilization)}
                variant="outline"
              >
                {getCapacityStatus(capacityUtilization)}
              </Badge>
            </div>
          </div>
          <Progress className="h-3" value={capacityUtilization} />
        </div>

        {/* Performance Indicators */}
        <div className="grid grid-cols-1 gap-4 border-t pt-4 md:grid-cols-2">
          <div className="flex items-center gap-3">
            <div className="flex size-8 items-center justify-center rounded-full bg-green-100">
              <TrendingUp className="size-4 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium">Growth Rate</p>
              <p className="text-xs text-gray-500">+12% this month</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex size-8 items-center justify-center rounded-full bg-blue-100">
              <Users className="size-4 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium">Customer Satisfaction</p>
              <p className="text-xs text-gray-500">
                Based on {totalOrders} orders
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
