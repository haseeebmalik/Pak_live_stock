"use client"

import { useEffect, useState } from "react"

import { OrderStatus } from "@package/db"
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
import { ArrowLeft, Calendar, Filter } from "lucide-react"
import { useRouter } from "next/navigation"

import {
  getEffectiveOrderStatus,
  ORDER_STATUS_FILTER_OPTIONS,
} from "@/lib/buyerStatusAndDateUtils"
import { isOrderTrulyExpired } from "@/lib/buyerStatusAndDateUtils/orderUtils"
import { getAllOrders, getOrderById } from "@/lib/mock/orders"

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
  const [searchQuery, setSearchQuery] = useState("")
  const [dateFilter, setDateFilter] = useState<string>("all")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [farmFilter, setFarmFilter] = useState<string>("all")
  const [isClient, setIsClient] = useState(false)
  const ordersPerPage = 10

  // Fix hydration by ensuring client-side rendering
  useEffect(() => {
    setIsClient(true)
  }, [])

  // Helper function to create consistent dates (prevents hydration issues)
  const createConsistentDate = (dateString: string) => {
    // Parse date string consistently regardless of timezone
    const [year, month, day] = dateString.split("-").map(Number)
    return new Date(year, month - 1, day) // month is 0-indexed
  }

  // Filter orders
  const filteredOrders = getAllOrders()
    // Exclude contract-related orders from this view (treat undefined as non-recurring)
    .filter((order) => order.isRecurringOrder !== true)
    // Filter out expired orders
    .filter((order) => !isOrderTrulyExpired(order.status, order.expiresAtIso))
    .filter((order) => {
      // Use effective status so expired PENDING orders show as EXPIRED
      const statusToCheck: OrderStatus = isClient
        ? getEffectiveOrderStatus(order.status, order.expiresAtIso, {
            isRecurringOrder: order.isRecurringOrder,
            // In this list we excluded recurring orders, so this won't affect; kept for completeness if logic changes
            autoConfirmAtIso: (order as { autoConfirmAt?: string })
              .autoConfirmAt,
          })
        : order.status
      const matchesStatus =
        statusFilter === "all" || statusToCheck === statusFilter
      const matchesSearch =
        searchQuery === "" ||
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.productType.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.subtype.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (() => {
          // Also search in farm name if available
          const fullOrder = getOrderById(order.id)
          const farmName = fullOrder?.sellerInfo?.farmName
          return (
            farmName?.toLowerCase().includes(searchQuery.toLowerCase()) || false
          )
        })()

      // Farm name filtering - get full order details to check farm name
      let matchesFarm = true
      if (farmFilter !== "all") {
        const fullOrder = getOrderById(order.id)
        const farmName = fullOrder?.sellerInfo?.farmName
        matchesFarm =
          farmName?.toLowerCase().includes(farmFilter.toLowerCase()) || false
      }

      // Date filtering - only run on client side to prevent hydration issues
      let matchesDate = true
      if (
        isClient &&
        dateFilter === "custom" &&
        (startDate.length > 0 || endDate.length > 0)
      ) {
        const orderDate = createConsistentDate(order.createdAt)
        if (startDate.length > 0) {
          const start = createConsistentDate(startDate)
          matchesDate = orderDate >= start
        }
        if (endDate.length > 0) {
          const end = createConsistentDate(endDate)
          end.setHours(23, 59, 59, 999) // Include the entire end date
          matchesDate = orderDate <= end
        }
      } else if (isClient && dateFilter && dateFilter !== "all") {
        const today = new Date()
        switch (dateFilter) {
          case "today": {
            const todayStr = today.toISOString().split("T")[0]
            matchesDate = order.createdAt === todayStr
            break
          }
          case "week": {
            const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
            const weekAgoStr = weekAgo.toISOString().split("T")[0]
            matchesDate = order.createdAt >= weekAgoStr
            break
          }
          case "month": {
            const monthAgo = new Date(
              today.getTime() - 30 * 24 * 60 * 60 * 1000
            )
            const monthAgoStr = monthAgo.toISOString().split("T")[0]
            matchesDate = order.createdAt >= monthAgoStr
            break
          }
          case "last3months": {
            const threeMonthsAgo = new Date(
              today.getTime() - 90 * 24 * 60 * 60 * 1000
            )
            const threeMonthsAgoStr = threeMonthsAgo.toISOString().split("T")[0]
            matchesDate = order.createdAt >= threeMonthsAgoStr
            break
          }
        }
      }

      return matchesStatus && matchesSearch && matchesDate && matchesFarm
    })
    // Ensure most recent orders first
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage)
  const startIndex = (currentPage - 1) * ordersPerPage
  const currentOrders = filteredOrders.slice(
    startIndex,
    startIndex + ordersPerPage
  )

  // Removed getStatusBadge and getStatusText functions - now using utility functions

  // Show loading state during hydration
  if (!isClient) {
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
          <CardTitle className="flex items-center gap-2">
            <Filter className="size-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Status Filters */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Input
              className="max-w-sm"
              placeholder="Search by order ID, product type, subtype, or farm name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v as "all" | OrderStatus)}
            >
              <SelectTrigger className="w-48">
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

          {/* Farm Name Filter */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Input
              className="max-w-sm"
              placeholder="Filter by farm name..."
              value={farmFilter === "all" ? "" : farmFilter}
              onChange={(e) => setFarmFilter(e.target.value || "all")}
            />
          </div>

          {/* Date Filters */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <Calendar className="size-4 text-muted-foreground" />
              <span className="text-sm font-medium">Date Range:</span>
            </div>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-48">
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
                  className="w-40"
                  placeholder="Start Date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                <Input
                  className="w-40"
                  placeholder="End Date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            )}
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Showing {currentOrders.length} of {filteredOrders.length} orders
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
            {currentOrders.map((order) => (
              <OrderListItem
                key={order.id}
                deliveryDate={order.deliveryDate}
                deliveryTimeSlot={order.deliveryTimeSlot}
                driverName={order.driverName}
                driverPhone={order.driverPhone}
                expiresAt={order.expiresAt}
                expiresAtIso={order.expiresAtIso}
                hasOwnVehicle={order.hasOwnVehicle}
                id={order.id}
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
                Showing {startIndex + 1}-
                {Math.min(startIndex + ordersPerPage, filteredOrders.length)} of{" "}
                {filteredOrders.length} orders
              </div>
              <div className="flex gap-2">
                <Button
                  disabled={currentPage === 1}
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                >
                  Previous
                </Button>
                <Button
                  disabled={currentPage === totalPages}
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
