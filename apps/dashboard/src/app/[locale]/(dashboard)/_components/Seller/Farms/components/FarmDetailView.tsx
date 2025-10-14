/* eslint-disable react/jsx-max-depth */
"use client"

import { useEffect, useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Calendar as UiCalendar } from "@package/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { DatePickerWithRange } from "@package/ui/date-range-picker"
import { Popover, PopoverContent, PopoverTrigger } from "@package/ui/popover"
import { Progress } from "@package/ui/progress"
import { Separator } from "@package/ui/separator"
import { formatCurrency } from "@package/utils"
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  Calendar,
  Edit,
  MapPin,
  Package,
  TrendingUp,
} from "lucide-react"

import type { $Enums } from "@prisma/client"

import { mockFarmAnalytics, mockFarms } from "@/lib/mock/sellerData"
import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"

type Json = Record<string, unknown>

interface FarmDetailViewProps {
  farmId: string
  onBack: () => void
  onEdit?: (farmId: string) => void
}

interface FarmData {
  id: string
  name: string
  type: $Enums.FarmType
  subType: string | null
  location: Json | null
  province: string
  district: string
  tehsil: string
  capacityMode: $Enums.CapacityMode
  capacityUnit: $Enums.QuantityUnit
  availableSellingCapacity: number
  availableDailyCapacity: number
  totalDailyCapacity: number | null
  totalOrders: number
  totalContracts: number
  farmStatus: $Enums.FarmStatus
  createdAt: string
  updatedAt: string
  // Analytics data
  averageOrderValue: number
  averageRating: number
  totalRevenue: number
  lastOrderDate: string | null
  ordersThisMonth: number
  capacityUtilization: number
  // Owner information
  owner: {
    id: string
    name: string | null
    email: string | null
    sellerLevel: $Enums.SellerLevel
  }
  // Recent orders
  recentOrders: Array<{
    id: string
    status: $Enums.OrderStatus
    totalAmount: number | null
    deliveryDate: string
    buyer: {
      name: string | null
    }
  }>
}

export function FarmDetailView({
  farmId,
  onBack,
  onEdit,
}: FarmDetailViewProps): JSX.Element {
  type LocalDateRange =
    | { from: Date | undefined; to?: Date | undefined }
    | undefined
  const [farm, setFarm] = useState<FarmData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [performanceRange, setPerformanceRange] =
    useState<LocalDateRange>(undefined)
  const [capacityDate, setCapacityDate] = useState<Date | undefined>(undefined)

  useEffect(() => {
    const fetchFarmDetails = async () => {
      try {
        setLoading(true)

        // Get mock farm data
        const mockFarm = mockFarms.find((farm) => farm.id === farmId)
        const mockAnalytics = mockFarmAnalytics[farmId]

        if (!mockFarm) {
          setError("Farm not found")
          return
        }

        // Transform the mock data to match the expected FarmData interface
        const farmData: FarmData = {
          id: mockFarm.id,
          name: mockFarm.name,
          type: mockFarm.type,
          subType: mockFarm.subType,
          location: mockFarm.location,
          province: mockFarm.location?.province || "Unknown",
          district: mockFarm.location?.city || "Unknown",
          tehsil: mockFarm.location?.city || "Unknown",
          capacityMode: mockFarm.capacityMode,
          capacityUnit: mockFarm.capacityUnit,
          availableSellingCapacity: mockFarm.currentCapacity,
          availableDailyCapacity: mockFarm.currentCapacity,
          totalDailyCapacity: mockFarm.totalCapacityDaily ?? null,
          totalOrders: mockFarm.totalOrders,
          totalContracts: mockAnalytics.totalContracts || 0,
          farmStatus: mockFarm.isVerified ? "ACTIVE" : "INACTIVE",
          createdAt: mockFarm.createdAt,
          updatedAt: mockFarm.createdAt, // Using createdAt as updatedAt for mock
          // Analytics data from mockFarmAnalytics
          averageOrderValue: mockAnalytics.averageOrderValue
            ? parseFloat(mockAnalytics.averageOrderValue.replace(/[^\d]/g, ""))
            : 0,
          averageRating: mockAnalytics.averageRating || 0,
          totalRevenue: mockAnalytics.averageOrderValue
            ? parseFloat(
                mockAnalytics.averageOrderValue.replace(/[^\d]/g, "")
              ) * mockFarm.totalOrders
            : 0,
          lastOrderDate: mockAnalytics.lastOrderDate || null,
          ordersThisMonth: mockAnalytics.pendingOrders || 0,
          capacityUtilization: mockAnalytics.capacityUtilization || 0,
          // Owner information (mock data)
          owner: {
            id: "user-123",
            name: "Mock Owner",
            email: "owner@example.com",
            sellerLevel: "LEVEL_1",
          },
          // Recent orders (mock data)
          recentOrders: [
            {
              id: "order-1",
              status: "ORDER_DELIVERED",
              totalAmount: 15000,
              deliveryDate: new Date().toISOString(),
              buyer: { name: "Mock Buyer" },
            },
          ],
        }

        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 1000))

        setFarm(farmData)
      } catch (err) {
        setError("Failed to load farm details")
      } finally {
        setLoading(false)
      }
    }

    ;(async () => {
      await fetchFarmDetails()
    })().catch(() => {
      // errors are handled inside fetchFarmDetails
    })
  }, [farmId])

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading farm details...</p>
        </div>
      </div>
    )
  }

  if (error || !farm) {
    return (
      <div className="py-12 text-center">
        <AlertCircle className="mx-auto mb-4 size-12 text-destructive" />
        <h3 className="mb-2 text-lg font-semibold">
          Failed to load farm details
        </h3>
        <p className="mb-4 text-muted-foreground">
          {error || "Farm not found"}
        </p>
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 size-4" />
          Back
        </Button>
      </div>
    )
  }

  // Helper functions
  const getFarmTypeDisplay = (type: $Enums.FarmType) => {
    const typeMap = {
      CHICKEN: "Chicken Farm",
      EGG: "Egg Farm",
      MILK: "Dairy Farm",
    }
    const baseType = typeMap[type] || type
    return baseType
  }

  const getCapacityDisplay = () => {
    if (farm.capacityMode === "ONE_TIME") {
      return {
        label: "Available Stock",
        value: `${farm.availableSellingCapacity.toLocaleString()} ${farm.capacityUnit}`,
        showProgress: false,
      }
    } else {
      const remainingPercentage = farm.totalDailyCapacity
        ? (farm.availableDailyCapacity / farm.totalDailyCapacity) * 100
        : 0
      return {
        label: "Daily Capacity",
        value: `${farm.availableDailyCapacity.toLocaleString()} / ${farm.totalDailyCapacity?.toLocaleString() || "N/A"} ${farm.capacityUnit}`,
        percentage: remainingPercentage,
        showProgress: true,
      }
    }
  }

  const getStatusColor = (status: $Enums.FarmStatus) => {
    switch (status) {
      case "ACTIVE":
        return "bg-green-100 text-green-800"
      case "INACTIVE":
        return "bg-gray-100 text-gray-800"
      case "SUSPENDED":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const capacityInfo = getCapacityDisplay()
  // Derive completed metrics for performance cards
  const analytics = mockFarmAnalytics[farm.id]
  const sourceFarm = mockFarms.find((f) => f.id === farm.id)
  const completedOrders = Math.max(
    0,
    (farm.totalOrders || 0) -
      ((analytics.pendingOrders || 0) +
        (analytics.confirmedOrders || 0) +
        (analytics.dispatchedOrders || 0))
  )
  const completedContracts = Math.max(
    0,
    (analytics.totalContracts || 0) - (sourceFarm?.activeContracts || 0)
  )

  const formatCompactPKR = (amount: number) => {
    const abs = Math.abs(amount)
    const decimals = 2
    if (abs >= 1_000_000) {
      const value = amount / 1_000_000
      return `PKR ${value.toFixed(decimals)}M`
    }
    if (abs >= 100_000) {
      const value = amount / 100_000
      return `PKR ${value.toFixed(decimals)}L`
    }
    if (abs >= 1_000) {
      const value = amount / 1_000
      return `PKR ${value.toFixed(decimals)}K`
    }
    return formatCurrency(amount)
  }

  const getFullAddress = (loc: Json | null): string | undefined => {
    if (!loc || typeof loc !== "object") return undefined
    const value = (loc as Record<string, unknown>).fullAddress
    return typeof value === "string" ? value : undefined
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:gap-4">
          <Button size="sm" variant="outline" onClick={onBack}>
            <ArrowLeft className="mr-2 size-4" />
            Back
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                {farm.name}
              </h1>
              <Badge className={getStatusColor(farm.farmStatus)}>
                {farm.farmStatus}
              </Badge>
            </div>
            <p className="mt-1 text-gray-600">
              {getFarmTypeDisplay(farm.type)}
            </p>
            {onEdit && (
              <div className="mt-3">
                <Button variant="outline" onClick={() => onEdit(farm.id)}>
                  <Edit className="mr-2 size-4" />
                  Edit Farm
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Main Content */}
        <div className="space-y-4 lg:col-span-2">
          {/* Performance Metrics */}
          <Card className="border-l-4 border-l-primary/20 transition-all duration-200 hover:shadow-lg">
            <CardHeader className="relative z-10 flex flex-col items-start justify-between gap-2 py-3 sm:flex-row sm:items-center">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="size-5" />
                Performance Metrics
              </CardTitle>
              <div className="flex w-full items-center sm:w-auto">
                <DatePickerWithRange
                  calendarProps={{ toDate: new Date() }}
                  date={performanceRange}
                  setDate={setPerformanceRange}
                />
              </div>
            </CardHeader>
            <CardContent className="relative z-10 pt-0">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <div className="rounded-lg bg-green-50 p-3 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {formatCompactPKR(farm.totalRevenue)}
                  </div>
                  <div className="text-sm text-green-600">Total Revenue</div>
                </div>
                <div className="rounded-lg bg-blue-50 p-3 text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {completedOrders}
                  </div>
                  <div className="text-sm text-blue-600">Completed Orders</div>
                </div>
                <div className="rounded-lg bg-purple-50 p-3 text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {completedContracts}
                  </div>
                  <div className="text-sm text-purple-600">
                    Completed Contracts
                  </div>
                </div>
                <div className="rounded-lg bg-yellow-50 p-3 text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    {farm.averageRating.toFixed(1)}
                  </div>
                  <div className="text-sm text-yellow-600">Avg Rating</div>
                </div>
              </div>
            </CardContent>
          </Card>
          {/* Farm Overview */}
          <Card className="border-l-4 border-l-primary/20 transition-all duration-200 hover:shadow-lg">
            <CardHeader className="relative z-10 py-3">
              <CardTitle className="flex items-center gap-2">
                <Package className="size-5" />
                Farm Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="relative z-10 space-y-4 pt-0">
              {/* Basic Information */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <span className="text-sm font-medium text-gray-500">
                      Farm Type
                    </span>
                    <p className="text-lg font-semibold">
                      {getFarmTypeDisplay(farm.type)}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">
                      Location
                    </span>
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-1 size-4 text-gray-400" />
                      <div>
                        <p className="font-medium">
                          {getFullAddress(farm.location) ?? "Location not set"}
                        </p>
                        <p className="text-sm text-gray-500">
                          {farm.tehsil}, {farm.district}, {farm.province}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <span className="text-sm font-medium text-gray-500">
                      Created
                    </span>
                    <p className="text-lg font-semibold">
                      {formatDateConsistent(farm.createdAt)}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-500">
                      Last Updated
                    </span>
                    <p className="text-lg font-semibold">
                      {formatDateConsistent(farm.updatedAt)}
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Capacity Information */}
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-lg font-semibold">
                    <BarChart3 className="size-5" />
                    Production Capacity
                  </h3>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        className="justify-start"
                        size="sm"
                        variant="outline"
                      >
                        <Calendar className="mr-2 size-4" />
                        {capacityDate
                          ? formatDateConsistent(capacityDate.toISOString())
                          : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <UiCalendar
                        initialFocus
                        mode="single"
                        selected={capacityDate}
                        onSelect={(date) => setCapacityDate(date)}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="rounded-lg bg-gray-50 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-medium">{capacityInfo.label}</span>
                    {capacityInfo.showProgress && (
                      <span className="text-sm font-medium text-green-600">
                        {capacityInfo.percentage?.toFixed(0)}% remaining
                      </span>
                    )}
                  </div>
                  <p className="mb-1.5 text-2xl font-bold text-primary">
                    {capacityInfo.value}
                  </p>
                  {capacityInfo.showProgress && (
                    <Progress className="h-2" value={capacityInfo.percentage} />
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
