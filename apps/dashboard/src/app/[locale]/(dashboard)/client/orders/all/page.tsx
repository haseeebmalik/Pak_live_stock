/* eslint-disable react/jsx-max-depth */
"use client"

import { useCallback, useEffect, useId, useState } from "react"

import { OrderStatus } from "@package/db"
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
import { ArrowLeft, Calendar, Filter, Loader2, Search, X } from "lucide-react"
import { useRouter } from "next/navigation"

import { useDebouncedFilters } from "@/hooks/useDebouncedFilters"
import { ORDER_STATUS_FILTER_OPTIONS } from "@/lib/buyerStatusAndDateUtils"
import { api } from "@/lib/trpc/react"

import { OrderListItem } from "../../../_components/Client/Orders/components/OrderListItem"

// Filtered status options for buyer's view all orders page - excluding scheduled, expired, and cancelled
const BUYER_ORDER_STATUS_FILTER_OPTIONS = ORDER_STATUS_FILTER_OPTIONS.filter(
  (option) =>
    option.value !== OrderStatus.ORDER_SCHEDULED &&
    option.value !== OrderStatus.ORDER_EXPIRED &&
    option.value !== OrderStatus.ORDER_CANCELLED
)

export default function AllOrdersPage() {
  const router = useRouter()
  const [currentPage, setCurrentPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all")
  const [dateFilter, setDateFilter] = useState<string>("all")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [isClient, setIsClient] = useState(false)
  const ordersPerPage = 10

  // State for actual API query parameters
  const [apiFilters, setApiFilters] = useState({
    searchQuery: "",
    farmFilter: "",
  })

  // State to track if we're currently searching (debounced)
  const [isSearching, setIsSearching] = useState(false)

  // Fix hydration by ensuring client-side rendering
  useEffect(() => {
    setIsClient(true)
  }, [])

  // Debounced filters hook
  const {
    searchQuery,
    farmFilter,
    isDebouncing,
    setSearchQuery,
    setFarmFilter,
    resetFilters,
  } = useDebouncedFilters({
    onFiltersChange: (filters) => {
      setApiFilters(filters)
      setCurrentPage(1) // Reset to first page when filters change
      setIsSearching(false) // Clear searching state when filters are applied
    },
  })

  // Update searching state based on debouncing
  useEffect(() => {
    setIsSearching(isDebouncing)
  }, [isDebouncing])

  // Fetch all orders from API with pagination and filtering
  const {
    data: allOrdersData,
    isLoading,
    isFetching,
  } = api.buyer.getAllOrders.useQuery({
    page: currentPage,
    limit: ordersPerPage,
    status: statusFilter === "all" ? undefined : statusFilter,
    search: apiFilters.searchQuery || undefined,
    farmFilter: apiFilters.farmFilter || undefined,
    dateFilter: dateFilter === "all" ? undefined : dateFilter,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
  })

  // Determine if we should show loading state (derived inline where needed)

  // Get orders and pagination info from API response
  const orders = allOrdersData?.orders || []
  const totalCount = allOrdersData?.totalCount || 0
  const totalPages = allOrdersData?.totalPages || 0
  const hasNextPage = allOrdersData?.hasNextPage || false
  const hasPreviousPage = allOrdersData?.hasPreviousPage || false

  // Effect to handle API response and clear debouncing state
  useEffect(() => {
    if (!isLoading && !isFetching && allOrdersData) {
      // API call completed, ensure debouncing state is cleared
      // This will be handled by the debounced hook automatically
    }
  }, [isLoading, isFetching, allOrdersData])

  // Orders are now filtered on the backend to exclude expired orders
  const filteredOrders = orders

  // Handle immediate filter updates (status, date filters)
  const handleStatusFilterChange = useCallback((value: "all" | OrderStatus) => {
    setStatusFilter(value)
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
    setDateFilter("all")
    setStartDate("")
    setEndDate("")
    setIsSearching(false)
    resetFilters()
    setCurrentPage(1)
  }, [resetFilters])

  // Check if any filters are active
  const hasActiveFilters =
    statusFilter !== "all" ||
    dateFilter !== "all" ||
    searchQuery !== "" ||
    (farmFilter !== "all" && farmFilter !== "") ||
    startDate !== "" ||
    endDate !== ""

  // Removed getStatusBadge and getStatusText functions - now using utility functions

  // IDs for accessible labels
  const searchInputId = useId()
  const farmInputId = useId()

  // Show loading state during hydration or initial API loading
  if (!isClient || isLoading) {
    return (
      <div className="container mx-auto space-y-6 p-4">
        <div className="space-y-4">
          <Button disabled className="w-full" variant="outline">
            <ArrowLeft className="mr-2 size-4" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold">All Orders</h1>
            <p className="text-muted-foreground">
              Manage and track all your orders
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-32 animate-pulse rounded-lg bg-gray-100" />
          <div className="h-96 animate-pulse rounded-lg bg-gray-100" />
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
          Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold">All Orders</h1>
          {/* <p className="text-muted-foreground">
            Independent orders only. Contract-generated scheduled orders are
            listed under My Contracts.
          </p> */}
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Filter className="size-5" />
              Filters
              {hasActiveFilters && (
                <Badge className="ml-2" variant="secondary">
                  {
                    [
                      statusFilter !== "all",
                      dateFilter !== "all",
                      searchQuery !== "",
                      farmFilter !== "all" && farmFilter !== "",
                      startDate !== "",
                      endDate !== "",
                    ].filter(Boolean).length
                  }{" "}
                  active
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
                Clear all
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Search and Status Filters */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <div>
                <label
                  className="text-sm font-medium text-muted-foreground"
                  htmlFor={searchInputId}
                >
                  Search Orders
                </label>
                <p className="mt-1 text-xs text-muted-foreground">
                  Search by order ID (exact), product subtype, or farm name
                </p>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className="px-10"
                  id={searchInputId}
                  placeholder="Search by order ID, product subtype, or farm name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {isSearching && searchQuery !== "" && (
                  <Loader2 className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
                )}
                {searchQuery && !isDebouncing && (
                  <Button
                    className="absolute right-1 top-1/2 size-6 -translate-y-1/2 p-0"
                    size="sm"
                    variant="ghost"
                    onClick={() => setSearchQuery("")}
                  >
                    <X className="size-3" />
                  </Button>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-sm font-medium text-muted-foreground">
                Order Status
              </span>
              <Select
                value={statusFilter}
                onValueChange={handleStatusFilterChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  {BUYER_ORDER_STATUS_FILTER_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Farm Name Filter */}
          <FarmNameFilter
            id={farmInputId}
            isDebouncing={isDebouncing}
            isSearching={isSearching}
            value={farmFilter === "all" ? "" : farmFilter}
            onChange={(value) => setFarmFilter(value || "all")}
            onClear={() => setFarmFilter("all")}
          />

          {/* Date Filters */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="size-4 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">
                Date Range
              </span>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Select value={dateFilter} onValueChange={handleDateFilterChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select date range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">Last 7 Days</SelectItem>
                  <SelectItem value="month">Last 30 Days</SelectItem>
                  <SelectItem value="last3months">Last 3 Months</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>

              {dateFilter === "custom" && (
                <div className="flex gap-2">
                  <Input
                    className="flex-1"
                    placeholder="Start Date"
                    type="date"
                    value={startDate}
                    onChange={(e) =>
                      handleCustomDateChange("startDate", e.target.value)
                    }
                  />
                  <Input
                    className="flex-1"
                    placeholder="End Date"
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
              Showing {filteredOrders.length} of {totalCount} orders
              {isSearching &&
                (searchQuery !== "" ||
                  (farmFilter !== "all" && farmFilter !== "")) && (
                  <span className="ml-2 text-blue-600">(Searching...)</span>
                )}
              {isFetching && !isDebouncing && (
                <span className="ml-2 text-blue-600">(Loading...)</span>
              )}
            </div>
            <div className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>All Orders</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <OrderListItem
                key={order.id}
                activeBidsCount={order.activeBidsCount}
                autoConfirmAtIso={order.autoConfirmAtIso}
                deliveryDate={order.deliveryDate}
                deliveryDistrict={order.deliveryDistrict}
                deliveryLocation={order.deliveryLocation}
                deliveryProvince={order.deliveryProvince}
                deliveryTehsil={order.deliveryTehsil}
                deliveryTimeSlot={order.deliveryTimeSlot}
                driverName={order.driverName}
                driverPhone={order.driverPhone}
                expiresAt={order.expiresAt}
                hasOwnVehicle={order.hasOwnVehicle}
                id={order.id}
                isRecurringOrder={order.isRecurringOrder}
                productType={order.productType}
                quantity={order.quantity}
                status={order.status}
                totalAmount={order.totalAmount}
                vehicleNumber={order.vehicleNumber}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Showing {(currentPage - 1) * ordersPerPage + 1}-
                {Math.min(currentPage * ordersPerPage, totalCount)} of{" "}
                {totalCount} orders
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
                  Previous
                </Button>
                <Button
                  disabled={!hasNextPage}
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

type FarmNameFilterProps = {
  id: string
  value: string
  isSearching: boolean
  isDebouncing: boolean
  onChange: (value: string) => void
  onClear: () => void
}

function FarmNameFilter({
  id,
  value,
  isSearching,
  isDebouncing,
  onChange,
  onClear,
}: FarmNameFilterProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-muted-foreground" htmlFor={id}>
        Farm Name
      </label>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="px-10"
          id={id}
          placeholder="Filter by farm name..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        {isSearching && value !== "" && (
          <Loader2 className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
        {value !== "" && !isDebouncing && (
          <Button
            className="absolute right-1 top-1/2 size-6 -translate-y-1/2 p-0"
            size="sm"
            variant="ghost"
            onClick={onClear}
          >
            <X className="size-3" />
          </Button>
        )}
      </div>
    </div>
  )
}
