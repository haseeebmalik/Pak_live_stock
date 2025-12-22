/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order*/
"use client"

import { useEffect, useState } from "react"

import { DataTable } from "@package/ui/data-table"
import { Input } from "@package/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Spinner } from "@package/ui/spinner"
import { Typography } from "@package/ui/typography"
import { CommissionPaymentStatus } from "@package/db"

import { useAdminContext } from "../../_contexts/adminContext"
import { usePaymentCycles } from "../../_hooks/usePaymentCycles"
import { paymentCyclesColumns } from "./paymentCyclesColumns"

import type { RouterOutputs } from "@package/api"

type PaginatedPaymentCycles = RouterOutputs["admin"]["paymentCycles"]["list"]
type PaymentCyclesTableProps = {
  initialPaginatedPaymentCyclesData?: PaginatedPaymentCycles
}

// Create status options from database enum with proper labels
const PAYMENT_CYCLE_STATUS_LABELS: Record<CommissionPaymentStatus, string> = {
  [CommissionPaymentStatus.ACTIVE]: "Active",
  [CommissionPaymentStatus.PROCESSING]: "Processing",
  [CommissionPaymentStatus.COMPLETED]: "Completed",
  [CommissionPaymentStatus.FAILED]: "Failed",
  [CommissionPaymentStatus.OVERDUE]: "Overdue",
  [CommissionPaymentStatus.CANCELLED]: "Cancelled",
}

const PAYMENT_CYCLE_STATUSES = Object.entries(PAYMENT_CYCLE_STATUS_LABELS).map(
  ([value, label]) => ({
    value: value as CommissionPaymentStatus,
    label,
  })
)

export function PaymentCyclesTable({
  initialPaginatedPaymentCyclesData,
}: PaymentCyclesTableProps) {
  const { pagination, setPagination } = useAdminContext()
  const [statusFilter, setStatusFilter] = useState<
    CommissionPaymentStatus | undefined
  >()
  const [sellerIdSearch, setSellerIdSearch] = useState<string>("")
  const [debouncedSellerId, setDebouncedSellerId] = useState<string>("")

  // Debounce search input to reduce API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSellerId(sellerIdSearch)
    }, 2000) // 2 second debounce delay

    return () => clearTimeout(timer)
  }, [sellerIdSearch])

  // Reset pagination to page 1 when any filter changes
  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }, [statusFilter, debouncedSellerId, setPagination])

  const paymentCyclesQuery = usePaymentCycles({
    pagination,
    status: statusFilter,
    sellerId: debouncedSellerId || undefined,
    initialData: initialPaginatedPaymentCyclesData,
  })

  if (paymentCyclesQuery.isLoading) {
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
                value === "ALL" ? undefined : (value as CommissionPaymentStatus)
              )
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              {PAYMENT_CYCLE_STATUSES.map((status) => (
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
            Seller ID Filter
          </Typography>
          <Input
            placeholder="Search by seller ID..."
            value={sellerIdSearch}
            onChange={(event) => setSellerIdSearch(event.target.value)}
          />
        </div>
      </section>

      {/* Results count */}
      <div className="text-sm text-muted-foreground">
        Showing {paymentCyclesQuery.data?.paymentCycles.length ?? 0} of{" "}
        {paymentCyclesQuery.data?.totalCount ?? 0} payment cycles
      </div>

      {/* Data Table */}
      <DataTable
        columnToggle
        showPagination
        columns={paymentCyclesColumns}
        data={paymentCyclesQuery.data?.paymentCycles ?? []}
        customPagination={{
          pagination,
          setPagination,
          hasMore: paymentCyclesQuery.data?.pagination.hasMore || false,
          totalPages: paymentCyclesQuery.data?.pagination.totalPages || 0,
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
