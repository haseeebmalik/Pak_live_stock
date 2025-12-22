/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order*/
"use client"

import { useEffect, useState } from "react"

import { DataTable } from "@package/ui/data-table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Spinner } from "@package/ui/spinner"
import { Typography } from "@package/ui/typography"
import { OrderStatus } from "@package/db"

import { PROVINCES_WITH_ALL_OPTIONS } from "@package/utils"

import { useAdminContext } from "../../_contexts/adminContext"
import { useOrders } from "../../_hooks/useOrders"
import { ordersColumns } from "./ordersColumns"

import type { RouterOutputs } from "@package/api"

type PaginatedOrders = RouterOutputs["admin"]["orders"]["list"]
type OrdersTableProps = {
  initialPaginatedOrdersData?: PaginatedOrders
}

// Create status options from database enum with proper labels
const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  [OrderStatus.ORDER_PENDING]: "Pending",
  [OrderStatus.ORDER_CONFIRMED]: "Confirmed",
  [OrderStatus.ORDER_DISPATCHED]: "Dispatched",
  [OrderStatus.ORDER_ARRIVED]: "Arrived",
  [OrderStatus.ORDER_DELIVERED]: "Delivered",
  [OrderStatus.ORDER_CANCELLED]: "Cancelled",
  [OrderStatus.ORDER_EXPIRED]: "Expired",
  [OrderStatus.BUYER_ON_WAY]: "Buyer On Way",
  [OrderStatus.BUYER_ARRIVED]: "Buyer Arrived",
  [OrderStatus.ORDER_SCHEDULED]: "Scheduled",
}

const ORDER_STATUSES = Object.entries(ORDER_STATUS_LABELS).map(
  ([value, label]) => ({
    value: value as OrderStatus,
    label,
  })
)

export function OrdersTable({ initialPaginatedOrdersData }: OrdersTableProps) {
  const { pagination, setPagination } = useAdminContext()
  const [statusFilter, setStatusFilter] = useState<OrderStatus | undefined>()
  const [provinceFilter, setProvinceFilter] = useState<string | undefined>()
  // const [dateRange, setDateRange] = useState<any>()

  // Reset pagination to page 1 when any filter changes
  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }, [statusFilter, provinceFilter, setPagination])

  const ordersQuery = useOrders({
    pagination,
    status: statusFilter,
    deliveryProvince: provinceFilter,
    // dateFrom: dateRange?.from?.toISOString(),
    // dateTo: dateRange?.to?.toISOString(),
    initialData: initialPaginatedOrdersData,
  })

  if (ordersQuery.isLoading) {
    return <Spinner />
  }

  return (
    <section className="flex flex-col gap-6">
      {/* Filters */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:flex-wrap">
        <div className="flex min-w-[200px] flex-1 flex-col gap-1">
          <Typography
            className="text-xs uppercase tracking-wide"
            variant="muted"
          >
            Status Filter
          </Typography>
          <Select
            value={statusFilter ?? "ALL"}
            onValueChange={(value) =>
              setStatusFilter(
                value === "ALL" ? undefined : (value as OrderStatus)
              )
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              {ORDER_STATUSES.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex min-w-[200px] flex-1 flex-col gap-1">
          <Typography
            className="text-xs uppercase tracking-wide"
            variant="muted"
          >
            Province Filter
          </Typography>
          <Select
            value={provinceFilter ?? "ALL"}
            onValueChange={(value) =>
              setProvinceFilter(value === "ALL" ? undefined : value)
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="All provinces" />
            </SelectTrigger>
            <SelectContent>
              {PROVINCES_WITH_ALL_OPTIONS.map((province) => (
                <SelectItem key={province.value} value={province.value}>
                  {province.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Temporarily commented out to isolate error */}
        {/* <div className="flex min-w-[280px] flex-1 flex-col gap-1">
          <Typography
            className="text-xs uppercase tracking-wide"
            variant="muted"
          >
            Date Range
          </Typography>
          <DatePickerWithRange
            date={dateRange}
            setDate={setDateRange}
            className="w-full"
          />
        </div> */}
      </section>

      {/* Results count */}
      <div className="text-sm text-muted-foreground">
        Showing {ordersQuery.data?.orders.length ?? 0} of{" "}
        {ordersQuery.data?.totalCount ?? 0} orders
      </div>

      {/* Data Table */}
      <DataTable
        columnToggle
        showPagination
        columns={ordersColumns}
        data={ordersQuery.data?.orders ?? []}
        customPagination={{
          pagination,
          setPagination,
          hasMore: ordersQuery.data?.pagination.hasMore || false,
          totalPages: ordersQuery.data?.pagination.totalPages || 0,
        }}
        initialState={{
          columnVisibility: {
            id: false,
          },
        }}
      />
    </section>
  )
}
