/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order*/
import { keepPreviousData } from "@tanstack/react-query"
import type { CommissionPaymentStatus } from "@package/db"

import { api } from "@/lib/trpc/react"

import type { PaginationState } from "@tanstack/react-table"
import type { RouterOutputs } from "@package/api"

type PaginatedPaymentCycles = RouterOutputs["admin"]["paymentCycles"]["list"]

type UsePaymentCyclesProps = {
  pagination: PaginationState
  status?: CommissionPaymentStatus
  sellerId?: string
  initialData?: PaginatedPaymentCycles
}

export function usePaymentCycles({
  pagination,
  status,
  sellerId,
  initialData,
}: UsePaymentCyclesProps) {
  // Only use initialData on the very first load (page 1, no filters)
  const isInitialLoad =
    pagination.pageIndex === 0 &&
    pagination.pageSize === 10 &&
    !status &&
    !sellerId

  return api.admin.paymentCycles.list.useQuery(
    {
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      status,
      sellerId,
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
