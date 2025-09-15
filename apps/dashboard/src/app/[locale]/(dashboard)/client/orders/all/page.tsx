/* eslint-disable @typescript-eslint/no-unnecessary-condition */
"use client"

import { useEffect, useState } from "react"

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
import { ArrowLeft, Calendar, Filter } from "lucide-react"
import { useRouter } from "next/navigation"

import type { $Enums } from "@package/db"

import { OrderActionButtons } from "../../../_components/Client/OrderManagement/OrderActionButtons"

type OrderStatus = $Enums.OrderStatus

type Order = {
  id: string
  productType: $Enums.FarmType
  subtype: string
  quantity: string
  totalAmount: string
  status: OrderStatus
  deliveryDate?: string
  createdAt: string
  hasOwnVehicle?: boolean
  marketRate?: string
  bidsCount?: number
  expiresAt?: string
}

// Mock data with more orders for pagination
const allOrders: Order[] = [
  {
    id: "ORD-1023",
    productType: "CHICKEN",
    subtype: "BROILER",
    quantity: "1,200 kg",
    totalAmount: "PKR 648,000",
    status: "PENDING",
    deliveryDate: "2025-09-12",
    createdAt: "2025-09-08",
    hasOwnVehicle: false,
    marketRate: "PKR 550/kg",
    bidsCount: 3,
    expiresAt: "2025-09-11 18:30",
  },
  {
    id: "ORD-1022",
    productType: "EGG",
    subtype: "DESI",
    quantity: "800 dozen",
    totalAmount: "PKR 440,000",
    status: "PENDING",
    deliveryDate: "2025-09-11",
    createdAt: "2025-09-07",
    hasOwnVehicle: true,
    marketRate: "PKR 550/dozen",
    bidsCount: 2,
    expiresAt: "2025-09-12 10:00",
  },
  {
    id: "ORD-1021",
    productType: "CHICKEN",
    subtype: "BROILER",
    quantity: "600 kg",
    totalAmount: "PKR 324,000",
    status: "CONFIRMED",
    deliveryDate: "2025-09-13",
    createdAt: "2025-09-06",
    hasOwnVehicle: false,
    marketRate: "PKR 540/kg",
  },
  {
    id: "ORD-1020",
    productType: "MILK",
    subtype: "BUFFALO",
    quantity: "500 liters",
    totalAmount: "PKR 90,000",
    status: "DISPATCHED",
    deliveryDate: "2025-09-10",
    createdAt: "2025-09-05",
    hasOwnVehicle: true,
    marketRate: "PKR 180/liter",
  },
  {
    id: "ORD-1019",
    productType: "EGG",
    subtype: "POULTRY",
    quantity: "1,000 dozen",
    totalAmount: "PKR 200,000",
    status: "DELIVERED",
    deliveryDate: "2025-09-09",
    createdAt: "2025-09-04",
    hasOwnVehicle: false,
    marketRate: "PKR 200/dozen",
  },
  {
    id: "ORD-1018",
    productType: "CHICKEN",
    subtype: "DESI",
    quantity: "800 kg",
    totalAmount: "PKR 576,000",
    status: "DELIVERED",
    deliveryDate: "2025-09-08",
    createdAt: "2025-09-03",
    hasOwnVehicle: true,
    marketRate: "PKR 720/kg",
  },
  // Add more orders for pagination demo
  ...Array.from({ length: 20 }, (_, i) => ({
    id: `ORD-${1000 + i}`,
    productType: ["CHICKEN", "EGG", "MILK"][i % 3] as $Enums.FarmType,
    subtype: ["BROILER", "DESI", "LAYER"][i % 3],
    quantity: `${500 + i * 10} ${["kg", "dozen", "liters"][i % 3]}`,
    totalAmount: `PKR ${(200000 + i * 10000).toLocaleString()}`,
    status: ["PENDING", "CONFIRMED", "DISPATCHED", "DELIVERED", "CANCELLED"][
      i % 5
    ] as OrderStatus,
    deliveryDate: `2025-09-${10 + (i % 20)}`,
    createdAt: `2025-09-${1 + (i % 8)}`,
    hasOwnVehicle: i % 2 === 0,
    marketRate: `PKR ${500 + i * 10}/${["kg", "dozen", "liters"][i % 3]}`,
    bidsCount: Math.floor(Math.random() * 5),
    expiresAt: `2025-09-${10 + (i % 20)} ${12 + (i % 12)}:${(i * 5) % 60}`,
  })),
]

export default function AllOrdersPage() {
  const router = useRouter()
  const [currentPage, setCurrentPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [dateFilter, setDateFilter] = useState<string>("all")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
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
  const filteredOrders = allOrders.filter((order) => {
    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter
    const matchesSearch =
      searchQuery === "" ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.productType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.subtype.toLowerCase().includes(searchQuery.toLowerCase())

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
        matchesDate = matchesDate && orderDate >= start
      }
      if (endDate.length > 0) {
        const end = createConsistentDate(endDate)
        end.setHours(23, 59, 59, 999) // Include the entire end date
        matchesDate = matchesDate && orderDate <= end
      }
    } else if (isClient && dateFilter !== "all") {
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
          const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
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

    return matchesStatus && matchesSearch && matchesDate
  })

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage)
  const startIndex = (currentPage - 1) * ordersPerPage
  const currentOrders = filteredOrders.slice(
    startIndex,
    startIndex + ordersPerPage
  )

  // Get status badge styling (matching BuyerDashboard)
  const getStatusBadge = (order: Order) => {
    if (order.status === "PENDING" && (order.bidsCount ?? 0) > 0) {
      return "bg-orange-100 text-orange-800"
    } else if (order.status === "PENDING") {
      return "bg-gray-100 text-gray-800"
    } else if (order.status === "CONFIRMED") {
      return "bg-green-100 text-green-800"
    } else if (order.status === "DISPATCHED") {
      return "bg-blue-100 text-blue-800"
    } else if (order.status === "DELIVERED") {
      return "bg-green-100 text-green-800"
    } else if (order.status === "CANCELLED") {
      return "bg-red-100 text-red-800"
    }
    return "bg-gray-100 text-gray-800"
  }

  const getStatusText = (order: Order) => {
    if (order.status === "PENDING" && (order.bidsCount ?? 0) > 0) {
      return "Bids Awaiting Response"
    } else if (order.status === "PENDING") {
      return "Waiting for Bids"
    }
    return order.status
  }

  // Show loading state during hydration
  if (!isClient) {
    return (
      <div className="container mx-auto space-y-6 p-4">
        <div className="flex items-center gap-4">
          <Button disabled variant="outline">
            <ArrowLeft className="mr-2 size-4" />
            Back to Dashboard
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
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 size-4" />
          Back to Dashboard
        </Button>
        <div>
          <h1 className="text-2xl font-bold">All Orders</h1>
          <p className="text-muted-foreground">
            Manage and track all your orders
          </p>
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
              placeholder="Search by order ID, product type, or subtype..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                <SelectItem value="DISPATCHED">Dispatched</SelectItem>
                <SelectItem value="DELIVERED">Delivered</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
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
            <Badge variant="secondary">{filteredOrders.length} total</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {currentOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-lg border p-4 transition-colors hover:bg-gray-50/50"
              >
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <h4 className="text-lg font-semibold">{order.id}</h4>
                    <p className="text-sm text-muted-foreground">
                      {order.productType} • {order.quantity}
                    </p>
                    {order.marketRate && (
                      <p className="text-xs text-blue-600">
                        Market Rate: {order.marketRate}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold">{order.totalAmount}</p>
                    <Badge className={getStatusBadge(order)}>
                      {getStatusText(order)}
                    </Badge>
                  </div>
                </div>

                <div className="mb-3 grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                  <div>
                    <span className="font-medium">Delivery:</span>{" "}
                    {order.deliveryDate}
                  </div>
                  <div>
                    <span className="font-medium">Transport:</span>{" "}
                    {order.hasOwnVehicle ? "Own Vehicle" : "Need Transport"}
                  </div>
                  <div>
                    <span className="font-medium">Status:</span>{" "}
                    {(() => {
                      if (
                        order.status === "PENDING" &&
                        (order.bidsCount ?? 0) > 0
                      ) {
                        return `${order.bidsCount} bids awaiting response`
                      }
                      if (order.status === "PENDING") {
                        return "Waiting for seller bids"
                      }
                      return order.status.toLowerCase()
                    })()}
                  </div>
                  {order.expiresAt && (
                    <div
                      className={
                        order.status === "PENDING" &&
                        (!order.bidsCount || order.bidsCount === 0)
                          ? "text-orange-600"
                          : ""
                      }
                    >
                      <span className="font-medium">Expires:</span>{" "}
                      {order.expiresAt}
                    </div>
                  )}
                </div>

                <OrderActionButtons
                  bidsCount={order.bidsCount}
                  hasBids={(order.bidsCount ?? 0) > 0}
                  orderId={order.id}
                  size="sm"
                  status={order.status}
                />
              </div>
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
