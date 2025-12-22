/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order*/
import { keepPreviousData } from "@tanstack/react-query"
import { PROVINCES_SELECT_OPTIONS } from "@package/utils"
import type { OrderStatus } from "@package/db"

import { api } from "@/lib/trpc/react"

import type { PaginationState } from "@tanstack/react-table"
import type { RouterOutputs } from "@package/api"

type PaginatedOrders = RouterOutputs["admin"]["orders"]["list"]

type UseOrdersProps = {
  pagination: PaginationState
  status?: OrderStatus
  deliveryProvince?: string
  dateFrom?: string
  dateTo?: string
  initialData?: PaginatedOrders
}

export function useOrders({
  pagination,
  status,
  deliveryProvince,
  dateFrom,
  dateTo,
  initialData,
}: UseOrdersProps) {
  // Only use initialData on the very first load (page 1, no filters)
  const isInitialLoad =
    pagination.pageIndex === 0 &&
    pagination.pageSize === 10 &&
    !status &&
    !deliveryProvince &&
    !dateFrom &&
    !dateTo

  return api.admin.orders.list.useQuery(
    {
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      status,
      deliveryProvince,
      dateFrom,
      dateTo,
    },
    {
      placeholderData: keepPreviousData,
      initialData: isInitialLoad ? initialData : undefined,
      // Ensure the query refetches when filters change
      refetchOnMount: true,
      refetchOnWindowFocus: false, // Prevent unnecessary refetches
      staleTime: 0, // Always consider data stale - forces refetch on param change
    }
  )
}

// Export provinces from shared constants
export const PROVINCES = PROVINCES_SELECT_OPTIONS
