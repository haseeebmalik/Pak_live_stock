"use client"

import { keepPreviousData } from "@tanstack/react-query"

import type { PaginatedSupportTickets } from "../_types"
import type { PaginationState } from "@tanstack/react-table"

import { api } from "@/lib/trpc/react"

type UseSupportTicketsProps = {
  pagination: PaginationState
  initialData: PaginatedSupportTickets
  filters: {
    status?: string
    category?: string
    priority?: string
    search?: string
  }
}

export function useSupportTickets({
  pagination,
  initialData,
  filters,
}: UseSupportTicketsProps) {
  // Only use initialData on the very first load (page 1, no filters)
  const isInitialLoad =
    pagination.pageIndex === 0 &&
    pagination.pageSize === 10 &&
    !filters.status &&
    !filters.category &&
    !filters.priority &&
    !filters.search

  return api.admin.support.list.useQuery(
    {
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      status: filters.status as
        | "OPEN"
        | "IN_PROGRESS"
        | "RESOLVED"
        | "CLOSED"
        | "ESCALATED"
        | undefined,
      category: filters.category as
        | "GENERAL"
        | "TECHNICAL"
        | "PAYMENTS"
        | "PARTNERSHIP"
        | undefined,
      priority: filters.priority as
        | "LOW"
        | "MEDIUM"
        | "HIGH"
        | "URGENT"
        | undefined,
      search: filters.search,
    },
    {
      placeholderData: keepPreviousData,
      initialData: isInitialLoad ? initialData : undefined,
      // Ensure the query refetches when filters change
      refetchOnMount: true,
    }
  )
}
