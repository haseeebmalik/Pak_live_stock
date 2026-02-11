/* eslint-disable react/jsx-max-depth */
/* eslint-disable max-lines */
/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order, no-nested-ternary */
"use client"

import { useEffect } from "react"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@package/ui/dialog"
import { Progress } from "@package/ui/progress"
import { Separator } from "@package/ui/separator"
import { useToast } from "@package/ui/toast"
import { areOrdersOpen } from "@package/utils"
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  MapPin,
  Package,
  Trash2,
  TrendingUp,
} from "lucide-react"

import type { $Enums } from "@prisma/client"

import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"
import { api } from "@/lib/trpc/react"
import { useTranslation } from "react-i18next"

interface FarmDetailViewProps {
  farmId: string
  onBack: () => void
  onEdit?: (farmId: string) => void
  onDelete?: () => void
}

export function FarmDetailView({
  farmId,
  onBack,
  // onEdit,
  onDelete,
}: FarmDetailViewProps): JSX.Element {
  const { toast } = useToast()
  const { t } = useTranslation("farmDetail")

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
      staleTime: 0,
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
    if (farm.capacityMode === "ONE_TIME") {
      return {
        label: t("capacity.availableSellingCapacity"),
        value: `${farm.availableSellingCapacity.toLocaleString()} ${farm.capacityUnit}`,
        showProgress: false,
        isNoData: false,
      }
    }
    const remainingPercentage = farm.totalDailyCapacity
      ? (Number(farm.availableDailyCapacity) /
          Number(farm.totalDailyCapacity)) *
        100
      : 0
    return {
      label: t("capacity.dailyCapacity"),
      value: `${farm.availableDailyCapacity.toLocaleString()} / ${farm.totalDailyCapacity?.toLocaleString() || "N/A"} ${farm.capacityUnit}`,
      percentage: remainingPercentage,
      showProgress: true,
      isNoData: false,
    }
  }

  const capacityInfo = getCapacityDisplay()

  const readyForSaleFlocks =
    (
      farm as {
        readyForSaleFlocks?: Array<{
          id: string
          name: string
          availableSellingKg: number
        }>
      }
    ).readyForSaleFlocks ?? []

  const hasReadyFlocks =
    farm.type === "CHICKEN" && readyForSaleFlocks.length > 0

  const hasCapacityStock =
    farm.capacityMode === "ONE_TIME"
      ? Number(farm.availableSellingCapacity) > 0
      : Number(farm.availableDailyCapacity) > 0

  const formatLocationText = (text: string): string => {
    return text
      .toLowerCase()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  const openFarmManagement = () => {
    const locale =
      typeof window !== "undefined"
        ? window.location.pathname.split("/")[1] || "en"
        : "en"
    window.location.href = `/${locale}/seller/farms/${farmId}/management`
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
          </div>
        </div>

        {/* CTA: Start Selling / Prepare flocks */}
        {ordersOpen && (
          <>
            {/* Chicken farms: if no ready-for-sale flocks, guide user to add/update flock instead of starting selling */}
            {farm.type === "CHICKEN" && !hasReadyFlocks && (
              <div className="rounded-2xl border border-orange-200/60 bg-gradient-to-br from-orange-50 to-amber-50 p-4 shadow-sm sm:p-6">
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="max-w-2xl">
                    <div className="mb-1 inline-flex items-center gap-2 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-orange-700">
                      <TrendingUp className="size-3.5" />
                      {t("cta.growSales")}
                    </div>
                    <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">
                      {t("cta.prepareFlocksTitle")}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      {t("cta.prepareFlocksDescription")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button
                      className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-100 sm:w-auto"
                      onClick={openFarmManagement}
                    >
                      {t("cta.prepareFlocksButton")}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Start Selling CTA – requires capacity stock and, for chicken farms, at least one ready-for-sale flock */}
            {hasCapacityStock &&
              (farm.type !== "CHICKEN" || hasReadyFlocks) && (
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
          </>
        )}

        <div className="grid grid-cols-1 gap-6">
          {/* Main Content */}
          <div className="space-y-4 lg:col-span-2">
            {/* Farm Management (CHICKEN farms only) – first card in place of performance */}
            {farm.type === "CHICKEN" && (
              <Card className="border-l-4 border-l-emerald-500/40 bg-gradient-to-br from-emerald-50/60 to-slate-50 transition-all duration-200 hover:shadow-lg hover:shadow-emerald-100/40">
                <CardHeader className="py-4">
                  <CardTitle className="flex items-center gap-2 text-slate-800">
                    <BarChart3 className="size-5 text-emerald-600" />
                    {t("poultrySection.title", {
                      defaultValue: "Farm management",
                    })}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-0">
                  <p className="text-sm text-slate-700">
                    {t("poultrySection.subtitle", {
                      defaultValue:
                        "Add and track flocks, mortality, expenses, and profit in a mobile-friendly dashboard.",
                    })}
                  </p>
                  <Button
                    className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-100 sm:w-auto"
                    onClick={() => {
                      const locale =
                        typeof window !== "undefined"
                          ? window.location.pathname.split("/")[1] || "en"
                          : "en"
                      window.location.href = `/${locale}/seller/farms/${farmId}/management`
                    }}
                  >
                    {t("poultrySection.open", { defaultValue: "Manage Farm" })}
                  </Button>
                </CardContent>
              </Card>
            )}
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
                      {farm.type === "CHICKEN"
                        ? t("capacity.readyForSaleFlocksTitle")
                        : farm.capacityMode === "ONE_TIME"
                          ? t("capacity.availableSellingCapacity")
                          : t("capacity.productionCapacity")}
                    </h3>
                    <Button
                      className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-100 sm:w-auto"
                      size="sm"
                      onClick={openFarmManagement}
                    >
                      {t("capacity.updateCapacity")}
                    </Button>
                  </div>

                  {/* Chicken + current view: per-flock cards */}
                  {farm.type === "CHICKEN" && (
                    <>
                      <p className="mb-3 text-sm text-slate-600">
                        {t("capacity.readyForSaleFlocksSubtitle")}
                      </p>
                      {(() => {
                        if (!readyForSaleFlocks.length) {
                          return (
                            <div className="rounded-lg border border-amber-200/50 bg-gradient-to-br from-amber-50 to-orange-50 p-4 shadow-sm">
                              <p className="font-medium text-amber-800">
                                {t("capacity.noReadyFlocks")}
                              </p>
                              <p className="mt-1 text-sm text-amber-700">
                                {t("capacity.noReadyFlocksHint")}
                              </p>
                            </div>
                          )
                        }
                        return (
                          <div className="grid gap-3 sm:grid-cols-2">
                            {readyForSaleFlocks.map((flock) => (
                              <div
                                key={flock.id}
                                className="rounded-lg border border-slate-200/50 bg-gradient-to-br from-slate-50 to-gray-50 p-4 shadow-sm"
                              >
                                <p className="mb-1 font-medium text-slate-800">
                                  {flock.name}
                                </p>
                                <p className="text-2xl font-bold text-slate-700">
                                  {t("capacity.kgAvailable", {
                                    value:
                                      flock.availableSellingKg.toLocaleString(),
                                  })}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {t("capacity.availableToSellInFlock")}
                                </p>
                              </div>
                            ))}
                          </div>
                        )
                      })()}
                    </>
                  )}

                  {/* Non-chicken or historical: single capacity card */}
                  {farm.type !== "CHICKEN" && (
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
                        {capacityInfo.showProgress &&
                          !capacityInfo.isNoData && (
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
                            <span className="text-lg">
                              {capacityInfo.value}
                            </span>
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
                  )}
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
    </div>
  )
}
