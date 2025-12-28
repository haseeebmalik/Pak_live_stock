/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order*/
import { keepPreviousData } from "@tanstack/react-query"
import type { ReferralEarningStatus } from "@package/db"

import { api } from "@/lib/trpc/react"

import type { PaginationState } from "@tanstack/react-table"
import type { RouterOutputs } from "@package/api"

type PaginatedReferralEarnings =
  RouterOutputs["admin"]["referralEarnings"]["list"]

type UseReferralEarningsProps = {
  pagination: PaginationState
  status?: ReferralEarningStatus
  referrerId?: string
  minPendingAmount?: number
  initialData?: PaginatedReferralEarnings
}

export function useReferralEarnings({
  pagination,
  status,
  referrerId,
  minPendingAmount,
  initialData,
}: UseReferralEarningsProps) {
  // Only use initialData on the very first load (page 1, no filters)
  const isInitialLoad =
    pagination.pageIndex === 0 &&
    pagination.pageSize === 10 &&
    !status &&
    !referrerId &&
    !minPendingAmount

  return api.admin.referralEarnings.list.useQuery(
    {
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      status,
      referrerId,
      minPendingAmount,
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
