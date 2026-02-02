/* eslint-disable react/jsx-max-depth */
/* eslint-disable max-lines */
/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order */
"use client"

import { useEffect, useState } from "react"

import { Button } from "@package/ui/button"
import { Calendar as UiCalendar } from "@package/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { DatePickerWithRange } from "@package/ui/date-range-picker"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@package/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@package/ui/popover"
import { Progress } from "@package/ui/progress"
import { Separator } from "@package/ui/separator"
import { useToast } from "@package/ui/toast"
import { areOrdersOpen, formatCurrency } from "@package/utils"
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  Calendar,
  Edit,
  MapPin,
  Package,
  Trash2,
  TrendingUp,
} from "lucide-react"

import type { $Enums } from "@prisma/client"

import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"
import { api } from "@/lib/trpc/react"
import { useTranslation } from "react-i18next"

import { SimpleCapacityDialog } from "./SimpleCapacityDialog"

// Helper function to get the best default month for calendar
// If we're late in the month (after day 25), default to next month
// Otherwise, default to current month
function getDefaultMonth(): Date {
  const today = new Date()
  const dayOfMonth = today.getDate()

  // If we're after the 25th, default to next month for better UX
  if (dayOfMonth > 25) {
    return new Date(today.getFullYear(), today.getMonth() + 1, 1)
  }

  return today
}

interface FarmDetailViewProps {
  farmId: string
  onBack: () => void
  onEdit?: (farmId: string) => void
  onDelete?: () => void
}

export function FarmDetailView({
  farmId,
  onBack,
  onEdit,
  onDelete,
}: FarmDetailViewProps): JSX.Element {
  const { toast } = useToast()
  const { t } = useTranslation("farmDetail")

  type LocalDateRange =
    | { from: Date | undefined; to?: Date | undefined }
    | undefined
  const [performanceRange, setPerformanceRange] =
    useState<LocalDateRange>(undefined)
  const [capacityDate, setCapacityDate] = useState<Date | undefined>(undefined)
  const [showCapacityDialog, setShowCapacityDialog] = useState(false)
  const [isCapacityDateOpen, setIsCapacityDateOpen] = useState(false)

  const ordersOpen = areOrdersOpen()

  // Use tRPC to fetch farm details - make sure we always get fresh data
  const {
    data: farm,
    isLoading: loading,
    error: apiError,
    refetch: refetchFarmDetail,
  } = api.farm.getDetail.useQuery(
    { farmId },
    {
      enabled: !!farmId,
      // Consider data immediately stale so every mount / focus will refetch
      staleTime: 0,
      // Match how dashboards handle freshness: refetch when mounted / focused / reconnected
      refetchOnMount: true,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    }
  )

  // Explicitly refetch farm detail when farmId changes
  useEffect(() => {
    if (farmId) {
      void refetchFarmDetail()
    }
  }, [farmId, refetchFarmDetail])

  // Fetch performance metrics with date filtering
  const {
    data: performanceMetrics,
    isLoading: performanceLoading,
    refetch: refetchPerformance,
  } = api.farm.getPerformanceMetrics.useQuery({
    farmId,
    fromDate: performanceRange?.from,
    toDate: performanceRange?.to,
  })

  // Only fetch historical capacity when a specific date is selected.
  // For "today" (no date), we rely on the main farm detail query.
  const useHistoricalCapacity = !!capacityDate
  const { data: capacityData, refetch: refetchCapacity } =
    api.farm.getCapacityData.useQuery(
      {
        farmId,
        date: capacityDate as Date,
      },
      {
        enabled: !!farmId && useHistoricalCapacity,
        staleTime: 0,
        refetchOnMount: true,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
      }
    )

  // Delete farm mutation
  const deleteFarmMutation = api.farm.delete.useMutation({
    onSuccess: () => {
      toast({
        title: t("toast.farmDeleted"),
      })

      // Call the onDelete callback if provided
      if (onDelete) {
        onDelete()
      }
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: t("toast.deleteFailedTitle"),
        description: error.message || t("toast.deleteFailedDescription"),
      })
    },
  })

  const error = apiError?.message || null

  // Refetch performance metrics when date range changes
  useEffect(() => {
    const refetch = async () => {
      if (performanceRange?.from || performanceRange?.to) {
        await refetchPerformance()
      }
    }
    void refetch()
  }, [performanceRange, refetchPerformance])

  // Refetch capacity data when date changes
  useEffect(() => {
    const refetch = async () => {
      if (capacityDate) {
        await refetchCapacity()
      }
    }
    void refetch()
  }, [capacityDate, refetchCapacity])

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
    )
  }

  if (error || !farm) {
    return (
      <div className="py-12 text-center">
        <AlertCircle className="mx-auto mb-4 size-12 text-destructive" />
        <h3 className="mb-2 text-lg font-semibold">
          {t("error.failedToLoadTitle")}
        </h3>
        <p className="mb-4 text-muted-foreground">
          {error || t("error.farmNotFound")}
        </p>
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 size-4" />
          {t("header.back")}
        </Button>
      </div>
    )
  }

  // Helper functions
  const getFarmTypeDisplay = (type: $Enums.FarmType) => {
    const key = `farmType.${type}` as const
    const translated = t(key)
    return translated !== key ? translated : type
  }

  const getCapacityDisplay = () => {
    const fmtDate = capacityDate
      ? formatDateConsistent(capacityDate.toISOString())
      : ""

    // Handle null capacity data (no records before query date)
    if (useHistoricalCapacity && capacityData === null) {
      return {
        label: t("capacity.capacityDataDate", { date: fmtDate }),
        value: t("capacity.noCapacityForDate"),
        showProgress: false,
        isNoData: true,
      }
    }

    // For historical view, use filtered capacity data.
    // For "today" view, always use farm detail data (latest snapshot).
    const capacityInfo = useHistoricalCapacity ? capacityData || farm : farm

    if (capacityInfo.capacityMode === "ONE_TIME") {
      return {
        label: capacityDate
          ? t("capacity.availableSellingCapacityDate", { date: fmtDate })
          : t("capacity.availableSellingCapacity"),
        value: `${capacityInfo.availableSellingCapacity.toLocaleString()} ${capacityInfo.capacityUnit}`,
        showProgress: false,
      }
    } else {
      const remainingPercentage = capacityInfo.totalDailyCapacity
        ? (Number(capacityInfo.availableDailyCapacity) /
            Number(capacityInfo.totalDailyCapacity)) *
          100
        : 0
      return {
        label: capacityDate
          ? t("capacity.dailyCapacityDate", { date: fmtDate })
          : t("capacity.dailyCapacity"),
        value: `${capacityInfo.availableDailyCapacity.toLocaleString()} / ${capacityInfo.totalDailyCapacity?.toLocaleString() || "N/A"} ${capacityInfo.capacityUnit}`,
        percentage: remainingPercentage,
        showProgress: true,
      }
    }
  }

  const capacityInfo = getCapacityDisplay()

  // Use filtered data from APIs, fallback to farm data if not available
  const completedOrders = performanceMetrics?.totalCompletedOrders ?? 0
  // completedContracts - Commented out for MVP (contracts not included in MVP)
  // TODO: Uncomment when ready to support contracts
  // const completedContracts = performanceMetrics?.totalCompletedContracts ?? 0
  // const completedContracts = 0 // Placeholder for MVP - contracts not included
  const totalRevenue = performanceMetrics?.totalRevenue ?? farm.totalRevenue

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

  const formatLocationText = (text: string): string => {
    return text
      .toLowerCase()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  // Marketing site URL for CTA
  const marketingUrl = process.env.NEXT_PUBLIC_MARKETING_APP_URL

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-orange-50/30">
      <div className="container mx-auto space-y-8 p-4">
        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl bg-orange-600 p-4 text-white shadow-2xl sm:p-6 lg:p-8">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />

          <div className="relative mb-4 sm:mb-6">
            <div className="flex items-center justify-between">
              <Button
                className="border-white/20 bg-white/10 text-sm text-white backdrop-blur-sm hover:bg-white/20 hover:text-white sm:text-base"
                variant="outline"
                onClick={onBack}
              >
                <ArrowLeft className="mr-2 size-4" />
                <span className="hidden sm:inline">{t("header.back")}</span>
                <span className="sm:hidden">{t("header.back")}</span>
              </Button>
              <div
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 backdrop-blur-sm ${
                  farm.farmStatus === "ACTIVE"
                    ? "border-green-400/30 bg-green-500/20"
                    : "border-red-400/30 bg-red-500/20"
                }`}
              >
                <div
                  className={`size-2 rounded-full ${
                    farm.farmStatus === "ACTIVE" ? "bg-green-400" : "bg-red-400"
                  }`}
                />
                <span
                  className={`text-sm font-medium ${
                    farm.farmStatus === "ACTIVE"
                      ? "text-green-100"
                      : "text-red-100"
                  }`}
                >
                  {t(`farms:status.${farm.farmStatus}`)}
                </span>
              </div>
            </div>
          </div>

          <div className="relative space-y-3 sm:space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm sm:size-12">
                <Package className="size-5 text-white sm:size-6" />
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                  {farm.name}
                </h1>
                <p className="text-lg font-medium text-orange-100 sm:text-xl">
                  {getFarmTypeDisplay(farm.type)}
                </p>
              </div>
            </div>
            {onEdit && (
              <div className="flex justify-start">
                <Button
                  className="border-white/20 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20 hover:text-white"
                  variant="outline"
                  onClick={() => onEdit(farm.id)}
                >
                  <Edit className="mr-2 size-4" />
                  {t("header.editFarm")}
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* CTA: Start Placing Offers – only visible once orders are open */}
        {ordersOpen && (
          <div className="rounded-2xl border border-orange-200/60 bg-gradient-to-br from-orange-50 to-amber-50 p-4 shadow-sm sm:p-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="max-w-2xl">
                <div className="mb-1 inline-flex items-center gap-2 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-700">
                  <TrendingUp className="size-3.5" />
                  {t("cta.growSales")}
                </div>
                <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">
                  {t("cta.startSelling")}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {t("cta.startSellingDescription")}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-100 sm:w-auto"
                  disabled={!marketingUrl}
                  onClick={() => {
                    if (marketingUrl) window.open(marketingUrl, "_blank")
                  }}
                >
                  {t("cta.startSelling")}
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6">
          {/* Main Content */}
          <div className="space-y-4 lg:col-span-2">
            {/* Performance Metrics */}
            <Card className="border-l-4 border-l-orange-500/30 bg-gradient-to-br from-orange-50 to-amber-50 transition-all duration-200 hover:shadow-lg hover:shadow-orange-100/50">
              <CardHeader className="relative z-10 flex flex-col items-start justify-between gap-2 py-4 sm:flex-row sm:items-center">
                <CardTitle className="flex items-center gap-2 text-slate-800">
                  <TrendingUp className="size-5 text-slate-600" />
                  {t("performance.title")}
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
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-green-200/50 bg-gradient-to-br from-green-100 to-green-200 p-4 text-center shadow-sm">
                    <div className="text-2xl font-bold text-green-700">
                      {performanceLoading ? (
                        <div className="mx-auto size-6 animate-spin rounded-full border-2 border-green-600 border-t-transparent" />
                      ) : (
                        formatCompactPKR(Number(totalRevenue))
                      )}
                    </div>
                    <div className="text-sm font-medium text-green-600">
                      {performanceRange?.from || performanceRange?.to
                        ? t("performance.filteredRevenue")
                        : t("performance.totalRevenue")}
                    </div>
                  </div>
                  <div className="rounded-xl border border-blue-200/50 bg-gradient-to-br from-blue-100 to-blue-200 p-4 text-center shadow-sm">
                    <div className="text-2xl font-bold text-blue-700">
                      {completedOrders}
                    </div>
                    <div className="text-sm font-medium text-blue-600">
                      {t("performance.completedOrders")}
                    </div>
                  </div>
                  {/* Completed Contracts - Commented out for MVP (contracts not included in MVP) */}
                  {/* TODO: Uncomment when ready to support contracts */}
                  {/* <div className="rounded-xl border border-purple-200/50 bg-gradient-to-br from-purple-100 to-purple-200 p-4 text-center shadow-sm">
                    <div className="text-2xl font-bold text-purple-700">
                      {completedContracts}
                    </div>
                    <div className="text-sm font-medium text-purple-600">
                      Completed Contracts
                    </div>
                  </div> */}
                </div>
              </CardContent>
            </Card>
            {/* Farm Overview */}
            <Card className="border-l-4 border-l-orange-500/30 bg-gradient-to-br from-orange-50/30 to-amber-50/30 transition-all duration-200 hover:shadow-lg hover:shadow-orange-100/30">
              <CardHeader className="relative z-10 py-4">
                <CardTitle className="flex items-center gap-2 text-slate-800">
                  <Package className="size-5 text-slate-600" />
                  {t("overview.title")}
                </CardTitle>
              </CardHeader>
              <CardContent className="relative z-10 space-y-4 pt-0">
                {/* Basic Information */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-4">
                    <div>
                      <span className="text-sm font-medium text-gray-500">
                        {t("overview.farmType")}
                      </span>
                      <p className="text-lg font-semibold">
                        {getFarmTypeDisplay(farm.type)}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">
                        {t("overview.location")}
                      </span>
                      <div className="flex items-start gap-2">
                        <MapPin className="mt-1 size-4 text-gray-400" />
                        <div>
                          <p className="font-medium">
                            {formatLocationText(farm.tehsil)},{" "}
                            {formatLocationText(farm.district)},{" "}
                            {formatLocationText(farm.province)}
                          </p>
                          <a
                            className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 hover:underline"
                            href={`https://www.google.com/maps/place/${encodeURIComponent(`${farm.tehsil}, ${farm.district}, ${farm.province}, Pakistan`)}`}
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            {t("overview.viewOnGoogleMaps")}
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <span className="text-sm font-medium text-gray-500">
                        {t("overview.created")}
                      </span>
                      <p className="text-lg font-semibold">
                        {formatDateConsistent(farm.createdAt.toISOString())}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">
                        {t("overview.lastUpdated")}
                      </span>
                      <p className="text-lg font-semibold">
                        {formatDateConsistent(farm.updatedAt.toISOString())}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500">
                        {t("overview.lastOrder")}
                      </span>
                      <p className="text-lg font-semibold">
                        {farm.lastOrderDate
                          ? formatDateConsistent(
                              farm.lastOrderDate.toISOString()
                            )
                          : t("overview.noOrdersYet")}
                      </p>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Capacity Information */}
                <div>
                  <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h3 className="flex items-center gap-2 text-lg font-semibold">
                      <BarChart3 className="size-5" />
                      {farm.capacityMode === "ONE_TIME"
                        ? t("capacity.availableSellingCapacity")
                        : t("capacity.productionCapacity")}
                    </h3>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <Button
                        className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-100 sm:w-auto"
                        size="sm"
                        onClick={() => setShowCapacityDialog(true)}
                      >
                        {t("capacity.updateCapacity")}
                      </Button>
                      <Popover
                        open={isCapacityDateOpen}
                        onOpenChange={setIsCapacityDateOpen}
                      >
                        <PopoverTrigger asChild>
                          <Button
                            className="w-full justify-start sm:w-auto"
                            size="sm"
                            variant="outline"
                          >
                            <Calendar className="mr-2 size-4" />
                            <span className="hidden sm:inline">
                              {capacityDate
                                ? formatDateConsistent(
                                    capacityDate.toISOString()
                                  )
                                : t("capacity.pickDate")}
                            </span>
                            <span className="sm:hidden">
                              {capacityDate
                                ? formatDateConsistent(
                                    capacityDate.toISOString()
                                  )
                                : t("capacity.date")}
                            </span>
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <UiCalendar
                            initialFocus
                            defaultMonth={getDefaultMonth()}
                            mode="single"
                            selected={capacityDate}
                            onSelect={(date) => {
                              if (date) {
                                // Normalize date to midnight UTC to prevent timezone shift issues
                                // This ensures the selected calendar date is preserved
                                const normalizedDate = new Date(
                                  Date.UTC(
                                    date.getFullYear(),
                                    date.getMonth(),
                                    date.getDate(),
                                    0,
                                    0,
                                    0,
                                    0
                                  )
                                )
                                setCapacityDate(normalizedDate)
                                setIsCapacityDateOpen(false)
                              } else {
                                setCapacityDate(date)
                              }
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                  <div
                    className={`rounded-lg border p-4 shadow-sm ${
                      capacityInfo.isNoData
                        ? "border-amber-200/50 bg-gradient-to-br from-amber-50 to-orange-50"
                        : "border-slate-200/50 bg-gradient-to-br from-slate-50 to-gray-50"
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-medium text-slate-800">
                        {capacityInfo.label}
                      </span>
                      {capacityInfo.showProgress && !capacityInfo.isNoData && (
                        <span className="text-sm font-medium text-slate-600">
                          {capacityInfo.percentage !== undefined
                            ? `${capacityInfo.percentage.toFixed(0)}% ${t("capacity.remaining")}`
                            : ""}
                        </span>
                      )}
                    </div>
                    <p
                      className={`mb-1.5 text-2xl font-bold ${
                        capacityInfo.isNoData
                          ? "text-amber-700"
                          : "text-slate-700"
                      }`}
                    >
                      {capacityInfo.isNoData ? (
                        <div className="flex items-center gap-2">
                          <AlertCircle className="size-5 text-amber-600" />
                          <span className="text-lg">{capacityInfo.value}</span>
                        </div>
                      ) : (
                        capacityInfo.value
                      )}
                    </p>
                    {capacityInfo.showProgress && !capacityInfo.isNoData && (
                      <Progress
                        className="h-1 bg-slate-100"
                        value={capacityInfo.percentage}
                      />
                    )}
                    {capacityInfo.isNoData && (
                      <p className="mt-2 text-sm text-amber-600">
                        {t("capacity.noRecordsBeforeDate")}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Delete Farm Section */}
            <Card className="border-l-4 border-l-red-500/30 bg-gradient-to-br from-red-50/30 to-pink-50/30 transition-all duration-200 hover:shadow-lg hover:shadow-red-100/30">
              <CardHeader className="relative z-10 py-4">
                <CardTitle className="flex items-center gap-2 text-red-800">
                  <Trash2 className="size-5" />
                  {t("dangerZone.title")}
                </CardTitle>
              </CardHeader>
              <CardContent className="relative z-10 space-y-4 pt-0">
                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                  <div className="mb-3">
                    <h4 className="font-semibold text-red-800">
                      {t("dangerZone.deleteFarm")}
                    </h4>
                    <p className="text-sm text-red-600">
                      {t("dangerZone.deleteWarning")}
                    </p>
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        className="h-10 px-4 text-sm font-medium shadow-sm transition-all duration-200 hover:shadow-md"
                        disabled={deleteFarmMutation.isPending}
                        variant="destructive"
                      >
                        {deleteFarmMutation.isPending ? (
                          <div className="flex items-center gap-2">
                            <svg
                              className="size-4 animate-spin"
                              fill="none"
                              viewBox="0 0 24 24"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              />
                              <path
                                className="opacity-75"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                fill="currentColor"
                              />
                            </svg>
                            {t("dangerZone.deleting")}
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Trash2 className="size-4" />
                            {t("dangerZone.deleteFarm")}
                          </div>
                        )}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl sm:w-[calc(100%-3rem)]">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-red-600">
                          <Trash2 className="size-5" />
                          {t("dangerZone.deleteConfirmTitle")}
                        </DialogTitle>
                        <DialogDescription>
                          {t("dangerZone.deleteConfirmDescription")}
                          <ul className="mt-2 list-disc space-y-1 pl-5">
                            <li>{t("dangerZone.deleteConfirmItem1")}</li>
                            <li>{t("dangerZone.deleteConfirmItem2")}</li>
                            <li>{t("dangerZone.deleteConfirmItem3")}</li>
                          </ul>
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter className="flex gap-2 sm:gap-0">
                        <Button
                          className="flex-1 sm:flex-none"
                          variant="outline"
                        >
                          {t("dangerZone.cancel")}
                        </Button>
                        <Button
                          className="flex-1 sm:flex-none"
                          disabled={deleteFarmMutation.isPending}
                          variant="destructive"
                          onClick={() => deleteFarmMutation.mutate({ farmId })}
                        >
                          {deleteFarmMutation.isPending ? (
                            <div className="flex items-center gap-2">
                              <svg
                                className="size-4 animate-spin"
                                fill="none"
                                viewBox="0 0 24 24"
                              >
                                <circle
                                  className="opacity-25"
                                  cx="12"
                                  cy="12"
                                  r="10"
                                  stroke="currentColor"
                                  strokeWidth="4"
                                />
                                <path
                                  className="opacity-75"
                                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                  fill="currentColor"
                                />
                              </svg>
                              {t("dangerZone.deleting")}
                            </div>
                          ) : (
                            t("dangerZone.deleteFarm")
                          )}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Edit Capacity Dialog */}
      <SimpleCapacityDialog
        farmId={farmId}
        open={showCapacityDialog}
        onOpenChange={setShowCapacityDialog}
        onSuccess={async () => {
          // Refetch farm detail and capacity data when capacity is updated
          await refetchFarmDetail()
          await refetchCapacity()
          await refetchPerformance()
        }}
      />
    </div>
  )
}
