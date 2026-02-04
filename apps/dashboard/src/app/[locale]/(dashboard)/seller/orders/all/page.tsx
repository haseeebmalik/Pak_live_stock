/* eslint-disable react/jsx-max-depth */
/* eslint-disable @typescript-eslint/no-unnecessary-condition */
"use client"

import { useCallback, useEffect, useId, useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Input } from "@package/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Separator } from "@package/ui/separator"
import { ArrowLeft, Calendar, Filter, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"

import type { $Enums } from "@package/db"

import { SELLER_ORDER_STATUS_FILTER_OPTIONS } from "@/lib/sellerStatusAndDateUtils"
import { api } from "@/lib/trpc/react"

import { SellerOrderListItem } from "../../../_components/Seller/Orders/components/SellerOrderListItem"

export default function AllSellerOrdersPage() {
  const router = useRouter()
  const { t } = useTranslation("orderAll")
  const getStatusLabel = (value: string) => {
    if (value === "all") return t("status.allOrders")
    if (value === "ORDER_ARRIVED") return t("status.reached")
    return t(`status.${value}`)
  }
  const [currentPage, setCurrentPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<"all" | $Enums.OrderStatus>(
    "all"
  )
  const [productTypeFilter, setProductTypeFilter] = useState<
    "all" | "CHICKEN" | "EGG" | "MILK"
  >("CHICKEN") // Default to CHICKEN - product type selector is commented out for now
  const [orderIdFilter, setOrderIdFilter] = useState("")
  const [debouncedOrderId, setDebouncedOrderId] = useState("")
  const [, setIsDebouncingOrderId] = useState(false)
  const [dateFilter, setDateFilter] = useState<string>("all")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [isClient, setIsClient] = useState(false)
  const ordersPerPage = 10

  // Fix hydration by ensuring client-side rendering
  useEffect(() => {
    setIsClient(true)
  }, [])

  // No invalidation needed here - refetchOnMount handles fresh data for the current query
  // Invalidation would cause duplicate API calls since we're already using refetchOnMount

  // Debounce orderId filter (3 seconds delay) - same pattern as marketing page
  useEffect(() => {
    // If empty, clear immediately
    if (orderIdFilter === "") {
      setDebouncedOrderId("")
      setIsDebouncingOrderId(false)
      return
    }

    // Show debouncing indicator
    setIsDebouncingOrderId(true)

    // Set timeout - will be cleared if user types again (cleanup function handles it)
    const t = setTimeout(() => {
      setDebouncedOrderId(orderIdFilter.trim())
      setIsDebouncingOrderId(false)
    }, 3000) // 3 seconds debounce delay

    // Cleanup: clear timeout if orderIdFilter changes before 3 seconds
    // This is the key - every time orderIdFilter changes, we clear the old timeout
    // and start a new 3-second timer
    return () => clearTimeout(t)
  }, [orderIdFilter])

  // Fetch orders from API with pagination and filtering
  // Only use debouncedOrderId to prevent API calls on every keystroke
  const { data: ordersData, isLoading } = api.seller.getOrders.useQuery(
    {
      page: currentPage,
      limit: ordersPerPage,
      orderId: debouncedOrderId || undefined,
      productType: productTypeFilter === "all" ? undefined : productTypeFilter, // Defaults to CHICKEN
      dateFilter: dateFilter === "all" ? undefined : dateFilter,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      status: statusFilter === "all" ? undefined : statusFilter,
    },
    {
      // Keep previous data visible during refetch (prevents UI flash)
      placeholderData: (prev) => prev,
      // Refetch on mount if stale (single API call, no duplicate)
      refetchOnMount: true,
      // Refetch on window focus for fresh data
      refetchOnWindowFocus: true,
      // Refetch on reconnect to get latest data after network issues
      refetchOnReconnect: true,
    }
  )

  // Get orders and pagination info from API response
  // Status filtering is now handled by the API, so no client-side filtering needed
  const orders = ordersData?.orders || []
  const totalCount = ordersData?.totalCount || 0
  const totalPages = ordersData?.totalPages || 0
  const hasNextPage = ordersData?.hasNextPage || false
  const hasPreviousPage = ordersData?.hasPreviousPage || false

  // Handle immediate filter updates (status, product type, order ID, date filters)
  const handleStatusFilterChange = useCallback(
    (value: "all" | $Enums.OrderStatus) => {
      setStatusFilter(value)
      setCurrentPage(1)
    },
    []
  )

  // const handleProductTypeFilterChange = useCallback(
  //   (value: "all" | "CHICKEN" | "EGG" | "MILK") => {
  //     setProductTypeFilter(value)
  //     setCurrentPage(1)
  //   },
  //   []
  // )

  const handleOrderIdFilterChange = useCallback((value: string) => {
    setOrderIdFilter(value)
    setCurrentPage(1)
  }, [])

  const handleDateFilterChange = useCallback((value: string) => {
    setDateFilter(value)
    setCurrentPage(1)
  }, [])

  const handleCustomDateChange = useCallback(
    (field: "startDate" | "endDate", value: string) => {
      if (field === "startDate") {
        setStartDate(value)
      } else {
        setEndDate(value)
      }
      setCurrentPage(1)
    },
    []
  )

  // Clear all filters
  const handleClearFilters = useCallback(() => {
    setStatusFilter("all")
    setProductTypeFilter("CHICKEN") // Reset to CHICKEN (default) instead of "all"
    setOrderIdFilter("")
    setDateFilter("all")
    setStartDate("")
    setEndDate("")
    setCurrentPage(1)
  }, [])

  // Check if any filters are active
  const hasActiveFilters =
    statusFilter !== "all" ||
    // productTypeFilter !== "all" || // Commented out - product type is fixed to CHICKEN for now
    orderIdFilter !== "" ||
    dateFilter !== "all" ||
    startDate !== "" ||
    endDate !== ""

  // IDs for accessible labels
  const orderIdInputId = useId()
  // const productTypeSelectId = useId()

  // Show loading state during hydration or initial API loading
  if (!isClient || (isLoading && !ordersData)) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 size-8 animate-spin rounded-full border-b-2 border-gray-900" />
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto space-y-6 p-4">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Button
          className="w-full sm:w-fit"
          variant="outline"
          onClick={() => router.back()}
        >
          <ArrowLeft className="mr-2 size-4" />
          {t("header.back")}
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{t("header.title")}</h1>
          {/* <p className="text-muted-foreground">
            All orders list here
          </p> */}
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Filter className="size-5" />
              {t("filters.title")}
              {hasActiveFilters && (
                <Badge className="ml-2" variant="secondary">
                  {
                    [
                      statusFilter !== "all",
                      // productTypeFilter !== "all", // Commented out - product type is fixed to CHICKEN for now
                      orderIdFilter !== "",
                      dateFilter !== "all",
                      startDate !== "",
                      endDate !== "",
                    ].filter(Boolean).length
                  }{" "}
                  {t("filters.active")}
                </Badge>
              )}
            </CardTitle>
            {hasActiveFilters && (
              <Button
                className="text-muted-foreground hover:text-foreground"
                size="sm"
                variant="ghost"
                onClick={handleClearFilters}
              >
                <X className="mr-1 size-4" />
                {t("filters.clearAll")}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Order ID and Product Type Filters */}
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <label
                className="text-sm font-medium text-muted-foreground"
                htmlFor={orderIdInputId}
              >
                {t("filters.orderId")}
              </label>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("filters.orderIdHint")}
              </p>
              <div className="relative">
                <Input
                  id={orderIdInputId}
                  placeholder={t("filters.orderIdPlaceholder")}
                  value={orderIdFilter}
                  onChange={(e) => handleOrderIdFilterChange(e.target.value)}
                />
                {orderIdFilter && (
                  <Button
                    className="absolute right-1 top-1/2 size-6 -translate-y-1/2 p-0"
                    size="sm"
                    variant="ghost"
                    onClick={() => handleOrderIdFilterChange("")}
                  >
                    <X className="size-3" />
                  </Button>
                )}
              </div>
            </div>

            {/* Product Type Filter - Commented out for now, defaulting to CHICKEN */}
            {/* <div className="space-y-2">
              <label
                className="text-sm font-medium text-muted-foreground"
                htmlFor={productTypeSelectId}
              >
                Product Type
              </label>
              <Select
                value={productTypeFilter}
                onValueChange={handleProductTypeFilterChange}
              >
                <SelectTrigger id={productTypeSelectId}>
                  <SelectValue placeholder="All Product Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Product Types</SelectItem>
                  <SelectItem value="CHICKEN">Chicken</SelectItem>
                  <SelectItem value="EGG">Egg</SelectItem>
                  <SelectItem value="MILK">Milk</SelectItem>
                </SelectContent>
              </Select>
            </div> */}
          </div>

          {/* Status Filter */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <span className="text-sm font-medium text-muted-foreground">
                {t("filters.orderStatus")}
              </span>
              <Select
                value={statusFilter}
                onValueChange={handleStatusFilterChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("filters.filterByStatus")} />
                </SelectTrigger>
                <SelectContent>
                  {SELLER_ORDER_STATUS_FILTER_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {getStatusLabel(option.value)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Date Filters */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="size-4 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">
                {t("filters.dateRange")}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Select value={dateFilter} onValueChange={handleDateFilterChange}>
                <SelectTrigger>
                  <SelectValue placeholder={t("filters.selectDateRange")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("filters.allTime")}</SelectItem>
                  <SelectItem value="today">{t("filters.today")}</SelectItem>
                  <SelectItem value="week">{t("filters.last7Days")}</SelectItem>
                  <SelectItem value="month">
                    {t("filters.last30Days")}
                  </SelectItem>
                  <SelectItem value="last3months">
                    {t("filters.last3Months")}
                  </SelectItem>
                  <SelectItem value="custom">
                    {t("filters.customRange")}
                  </SelectItem>
                </SelectContent>
              </Select>

              {dateFilter === "custom" && (
                <div className="flex gap-2">
                  <Input
                    className="flex-1"
                    placeholder={t("filters.startDate")}
                    type="date"
                    value={startDate}
                    onChange={(e) =>
                      handleCustomDateChange("startDate", e.target.value)
                    }
                  />
                  <Input
                    className="flex-1"
                    placeholder={t("filters.endDate")}
                    type="date"
                    value={endDate}
                    onChange={(e) =>
                      handleCustomDateChange("endDate", e.target.value)
                    }
                  />
                </div>
              )}
            </div>
          </div>

          <Separator />

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="text-sm text-muted-foreground">
              {t("pagination.showingOf", {
                count: orders.length,
                total: totalCount,
              })}
            </div>
            <div className="text-sm text-muted-foreground">
              {t("pagination.pageOf", {
                current: currentPage,
                total: totalPages || 1,
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>{t("list.title")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">
                {isLoading ? t("empty.loading") : t("empty.noOrders")}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {orders.map((order) => (
                  <SellerOrderListItem
                    key={order.id}
                    buyerLocation={order.buyerLocation}
                    buyerName={order.buyerName}
                    buyerServiceFee={order.buyerServiceFee}
                    deliveryDate={order.deliveryDate}
                    deliveryDistrict={order.deliveryDistrict}
                    deliveryProvince={order.deliveryProvince}
                    deliveryTehsil={order.deliveryTehsil}
                    deliveryTimeSlot={order.deliveryTimeSlot}
                    expiresAt={order.expiresAt}
                    hasOwnVehicle={order.hasOwnVehicle}
                    id={order.id}
                    myOfferStatus={order.myOfferStatus}
                    noBuyerFee={order.noBuyerFee}
                    offerExpiresAt={order.offerExpiresAt}
                    productType={order.productType}
                    quantity={order.quantity}
                    status={order.status}
                    totalAmount={order.totalAmount}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    {t("pagination.showingRangeOf", {
                      from: (currentPage - 1) * ordersPerPage + 1,
                      to: Math.min(currentPage * ordersPerPage, totalCount),
                      total: totalCount,
                    })}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      disabled={!hasPreviousPage}
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(1, prev - 1))
                      }
                    >
                      {t("pagination.previous")}
                    </Button>
                    <Button
                      disabled={!hasNextPage}
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                      }
                    >
                      {t("pagination.next")}
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
