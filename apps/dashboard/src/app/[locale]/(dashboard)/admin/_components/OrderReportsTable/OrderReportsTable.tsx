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

import type { PaginatedOrderReports } from "../../_types"

import { orderReportsColumns } from "./OrderReportsTableColumns"
import { useAdminContext } from "../../_contexts/adminContext"
import { useOrderReports } from "../../_hooks/useOrderReports"

type OrderReportsTableProps = {
  initialPaginatedOrderReports: PaginatedOrderReports
}

export function OrderReportsTable({
  initialPaginatedOrderReports,
}: OrderReportsTableProps) {
  const { pagination, setPagination } = useAdminContext()
  const [statusFilter, setStatusFilter] = useState<string | undefined>()
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>()
  const [reportTypeFilter, setReportTypeFilter] = useState<string | undefined>()
  const [userEmailSearch, setUserEmailSearch] = useState<string>("")
  const [orderIdSearch, setOrderIdSearch] = useState<string>("")
  const [debouncedUserEmail, setDebouncedUserEmail] = useState<string>("")
  const [debouncedOrderId, setDebouncedOrderId] = useState<string>("")

  // Debounce search inputs to reduce API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedUserEmail(userEmailSearch)
    }, 2000) // 2 second debounce delay

    return () => clearTimeout(timer)
  }, [userEmailSearch])

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedOrderId(orderIdSearch)
    }, 2000) // 2 second debounce delay

    return () => clearTimeout(timer)
  }, [orderIdSearch])

  // Reset pagination to page 1 when any filter changes
  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }, [
    statusFilter,
    categoryFilter,
    reportTypeFilter,
    debouncedUserEmail,
    debouncedOrderId,
    setPagination,
  ])

  const reportsQuery = useOrderReports({
    pagination,
    initialData: initialPaginatedOrderReports,
    filters: {
      userEmail: debouncedUserEmail || undefined,
      orderId: debouncedOrderId || undefined,
      status: statusFilter,
      category: categoryFilter,
      reportType: reportTypeFilter,
    },
  })

  if (reportsQuery.isLoading) {
    return <Spinner />
  }

  return (
    <section className="flex flex-col gap-6">
      <section className="flex flex-wrap items-center gap-4">
        <div className="flex flex-col gap-1">
          <Typography
            className="text-xs uppercase tracking-wide"
            variant="muted"
          >
            Status
          </Typography>
          <Select
            value={statusFilter ?? "ALL"}
            onValueChange={(value) =>
              setStatusFilter(value === "ALL" ? undefined : value)
            }
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All</SelectItem>
              <SelectItem value="OPEN">Open</SelectItem>
              <SelectItem value="ACKNOWLEDGED">Acknowledged</SelectItem>
              <SelectItem value="UNDER_REVIEW">Under Review</SelectItem>
              <SelectItem value="PENDING_INFO">Pending Info</SelectItem>
              <SelectItem value="ESCALATED">Escalated</SelectItem>
              <SelectItem value="RESOLVED">Resolved</SelectItem>
              <SelectItem value="CLOSED">Closed</SelectItem>
              <SelectItem value="REJECTED">Rejected</SelectItem>
              <SelectItem value="REOPENED">Reopened</SelectItem>
              <SelectItem value="ON_HOLD">On Hold</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1">
          <Typography
            className="text-xs uppercase tracking-wide"
            variant="muted"
          >
            Category
          </Typography>
          <Select
            value={categoryFilter ?? "ALL"}
            onValueChange={(value) =>
              setCategoryFilter(value === "ALL" ? undefined : value)
            }
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All</SelectItem>
              <SelectItem value="QUALITY_ISSUE">Quality Issue</SelectItem>
              <SelectItem value="DELIVERY_ISSUE">Delivery Issue</SelectItem>
              <SelectItem value="QUANTITY_ISSUE">Quantity Issue</SelectItem>
              <SelectItem value="PRICING_DISPUTE">Pricing Dispute</SelectItem>
              <SelectItem value="COMMUNICATION">Communication</SelectItem>
              <SelectItem value="UNPROFESSIONAL">Unprofessional</SelectItem>
              <SelectItem value="FRAUD_CONCERN">Fraud Concern</SelectItem>
              <SelectItem value="POLICY_VIOLATION">Policy Violation</SelectItem>
              <SelectItem value="PAYMENT_ISSUE">Payment Issue</SelectItem>
              <SelectItem value="FALSE_CLAIMS">False Claims</SelectItem>
              <SelectItem value="HARASSMENT">Harassment</SelectItem>
              <SelectItem value="NON_DELIVERY">Non Delivery</SelectItem>
              <SelectItem value="MISREPRESENTATION">
                Misrepresentation
              </SelectItem>
              <SelectItem value="CONTRACT_BREACH">Contract Breach</SelectItem>
              <SelectItem value="OTHER">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1">
          <Typography
            className="text-xs uppercase tracking-wide"
            variant="muted"
          >
            Report Type
          </Typography>
          <Select
            value={reportTypeFilter ?? "ALL"}
            onValueChange={(value) =>
              setReportTypeFilter(value === "ALL" ? undefined : value)
            }
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All</SelectItem>
              <SelectItem value="BUYER_REPORTS_SELLER">
                Buyer → Seller
              </SelectItem>
              <SelectItem value="SELLER_REPORTS_BUYER">
                Seller → Buyer
              </SelectItem>
              <SelectItem value="MUTUAL_DISPUTE">Mutual Dispute</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex min-w-[200px] flex-1 flex-col gap-1">
          <Typography
            className="text-xs uppercase tracking-wide"
            variant="muted"
          >
            User Email
          </Typography>
          <Input
            placeholder="Search by user email..."
            value={userEmailSearch}
            onChange={(event) => setUserEmailSearch(event.target.value)}
          />
        </div>

        <div className="flex min-w-[200px] flex-1 flex-col gap-1">
          <Typography
            className="text-xs uppercase tracking-wide"
            variant="muted"
          >
            Order ID
          </Typography>
          <Input
            placeholder="Search by order ID..."
            value={orderIdSearch}
            onChange={(event) => setOrderIdSearch(event.target.value)}
          />
        </div>
      </section>

      <div className="flex flex-col gap-4">
        <div className="text-sm text-muted-foreground">
          Showing {reportsQuery.data?.reports.length ?? 0} of{" "}
          {reportsQuery.data?.totalCount ?? 0} reports
        </div>
        <DataTable
          columnToggle
          showPagination
          columns={orderReportsColumns}
          data={reportsQuery.data?.reports ?? []}
          customPagination={{
            pagination,
            setPagination,
            hasMore: reportsQuery.data?.pagination.hasMore || false,
            totalPages: reportsQuery.data?.pagination.totalPages || 0,
          }}
          initialState={{
            columnVisibility: {
              id: false,
            },
          }}
        />
      </div>
    </section>
  )
}
