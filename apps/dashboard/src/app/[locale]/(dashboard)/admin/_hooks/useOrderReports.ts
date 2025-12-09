"use client"

import { keepPreviousData } from "@tanstack/react-query"

import type { PaginatedOrderReports } from "../_types"
import type { PaginationState } from "@tanstack/react-table"

import { api } from "@/lib/trpc/react"

type UseOrderReportsProps = {
  pagination: PaginationState
  initialData: PaginatedOrderReports
  filters: {
    userEmail?: string
    orderId?: string
    status?: string
    category?: string
    reportType?: string
  }
}

export function useOrderReports({
  pagination,
  initialData,
  filters,
}: UseOrderReportsProps) {
  // Only use initialData on the very first load (page 1, no filters)
  const isInitialLoad =
    pagination.pageIndex === 0 &&
    pagination.pageSize === 10 &&
    !filters.userEmail &&
    !filters.orderId &&
    !filters.status &&
    !filters.category &&
    !filters.reportType

  return api.admin.orderReports.list.useQuery(
    {
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      userEmail: filters.userEmail,
      orderId: filters.orderId,
      status: filters.status as
        | "OPEN"
        | "ACKNOWLEDGED"
        | "UNDER_REVIEW"
        | "PENDING_INFO"
        | "ESCALATED"
        | "RESOLVED"
        | "CLOSED"
        | "REJECTED"
        | "REOPENED"
        | "ON_HOLD"
        | undefined,
      category: filters.category as
        | "QUALITY_ISSUE"
        | "DELIVERY_ISSUE"
        | "QUANTITY_ISSUE"
        | "PRICING_DISPUTE"
        | "COMMUNICATION"
        | "UNPROFESSIONAL"
        | "FRAUD_CONCERN"
        | "POLICY_VIOLATION"
        | "PAYMENT_ISSUE"
        | "FALSE_CLAIMS"
        | "HARASSMENT"
        | "NON_DELIVERY"
        | "MISREPRESENTATION"
        | "CONTRACT_BREACH"
        | "OTHER"
        | undefined,
      reportType: filters.reportType as
        | "BUYER_REPORTS_SELLER"
        | "SELLER_REPORTS_BUYER"
        | "MUTUAL_DISPUTE"
        | undefined,
    },
    {
      placeholderData: keepPreviousData,
      initialData: isInitialLoad ? initialData : undefined,
      // Ensure the query refetches when filters change
      refetchOnMount: true,
    }
  )
}
