"use client"

import { Alert, AlertDescription } from "@package/ui/alert"
import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Progress } from "@package/ui/progress"
import { AlertTriangle, BarChart3, CheckCircle, Clock } from "lucide-react"

import type { $Enums } from "@prisma/client"

interface FarmCapacityCardProps {
  capacityMode: $Enums.CapacityMode
  capacityUnit: $Enums.QuantityUnit
  availableSellingCapacity: number
  availableDailyCapacity: number
  totalDailyCapacity: number | null
  className?: string
}

export function FarmCapacityCard({
  capacityMode,
  capacityUnit,
  availableSellingCapacity,
  availableDailyCapacity,
  totalDailyCapacity,
  className = "",
}: FarmCapacityCardProps) {
  const getCapacityDisplay = () => {
    if (capacityMode === "ONE_TIME") {
      return {
        label: "Available Selling Capacity",
        value: availableSellingCapacity,
        unit: capacityUnit,
        showProgress: false,
        description: "Current capacity available for selling",
      }
    } else {
      const remainingPercentage = totalDailyCapacity
        ? (availableDailyCapacity / totalDailyCapacity) * 100
        : 0
      return {
        label: "Daily Production Capacity",
        value: availableDailyCapacity,
        total: totalDailyCapacity,
        unit: capacityUnit,
        percentage: remainingPercentage,
        showProgress: true,
        description: "Daily production capacity remaining",
      }
    }
  }

  const getUnitDisplay = (unit: $Enums.QuantityUnit) => {
    const unitMap: Record<$Enums.QuantityUnit, string> = {
      DOZEN: "dozen",
      KG: "kg",
      LITER: "L",
    }
    return unitMap[unit]
  }

  const formatValue = (value: number) => {
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}k`
    }
    return value.toLocaleString()
  }

  const getCapacityStatus = () => {
    if (capacityMode === "ONE_TIME") {
      if (availableSellingCapacity === 0) {
        return {
          type: "warning" as const,
          message: "No stock available",
          icon: AlertTriangle,
        }
      } else if (availableSellingCapacity < 100) {
        return {
          type: "warning" as const,
          message: "Low stock - consider restocking",
          icon: AlertTriangle,
        }
      } else {
        return {
          type: "success" as const,
          message: "Stock available",
          icon: CheckCircle,
        }
      }
    } else {
      const percentage = totalDailyCapacity
        ? (availableDailyCapacity / totalDailyCapacity) * 100
        : 0

      if (percentage === 0) {
        return {
          type: "warning" as const,
          message: "No capacity remaining today",
          icon: AlertTriangle,
        }
      } else if (percentage < 20) {
        return {
          type: "warning" as const,
          message: "Low capacity remaining",
          icon: AlertTriangle,
        }
      } else {
        return {
          type: "success" as const,
          message: "Good capacity available",
          icon: CheckCircle,
        }
      }
    }
  }

  const capacityInfo = getCapacityDisplay()
  const status = getCapacityStatus()
  const StatusIcon = status.icon

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="size-5" />
          {capacityMode === "ONE_TIME"
            ? "Available Selling Capacity"
            : "Production Capacity"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Capacity Status Alert */}
        <Alert
          className={
            status.type === "warning"
              ? "border-yellow-200 bg-yellow-50"
              : "border-green-200 bg-green-50"
          }
        >
          <StatusIcon className="size-4" />
          <AlertDescription
            className={
              status.type === "warning" ? "text-yellow-800" : "text-green-800"
            }
          >
            {status.message}
          </AlertDescription>
        </Alert>

        {/* Capacity Display */}
        <div className="space-y-4">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">
                {capacityInfo.label}
              </span>
              {capacityInfo.showProgress &&
                capacityInfo.percentage !== undefined && (
                  <span className="text-sm font-medium text-green-600">
                    {capacityInfo.percentage.toFixed(0)}% remaining
                  </span>
                )}
            </div>

            <div className="rounded-lg bg-gray-50 p-4">
              <div className="text-center">
                <div className="mb-1 text-3xl font-bold text-primary">
                  {formatValue(capacityInfo.value)}{" "}
                  {getUnitDisplay(capacityInfo.unit)}
                </div>
                {capacityInfo.showProgress && capacityInfo.total && (
                  <div className="text-sm text-gray-500">
                    of {formatValue(capacityInfo.total)}{" "}
                    {getUnitDisplay(capacityInfo.unit)} total
                  </div>
                )}
              </div>

              {capacityInfo.showProgress &&
                capacityInfo.percentage !== undefined && (
                  <div className="mt-4">
                    <Progress className="h-3" value={capacityInfo.percentage} />
                  </div>
                )}
            </div>
          </div>

          <p className="text-sm text-gray-500">{capacityInfo.description}</p>
        </div>

        {/* Capacity Details */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Capacity Mode</span>
            <Badge variant="outline">
              {capacityMode === "ONE_TIME" ? "Stock-based" : "Daily Production"}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Unit of Measurement</span>
            <span className="font-medium">
              {getUnitDisplay(capacityInfo.unit)}
            </span>
          </div>

          {capacityMode === "PER_DAY" && totalDailyCapacity && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">
                Total Daily Capacity
              </span>
              <span className="font-medium">
                {formatValue(totalDailyCapacity)}{" "}
                {getUnitDisplay(capacityInfo.unit)}
              </span>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="border-t pt-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="size-4" />
            <span>
              {capacityMode === "ONE_TIME"
                ? "Stock levels are updated when orders are placed"
                : "Daily capacity resets every 24 hours"}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
