/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order*/
import { keepPreviousData } from "@tanstack/react-query"
import type { ReferralWithdrawalStatus } from "@package/db"

import { api } from "@/lib/trpc/react"

import type { PaginationState } from "@tanstack/react-table"
import type { RouterOutputs } from "@package/api"

type PaginatedReferralPayments =
  RouterOutputs["admin"]["referralPayments"]["list"]

type UseReferralPaymentsProps = {
  pagination: PaginationState
  status?: ReferralWithdrawalStatus
  referrerId?: string
  initialData?: PaginatedReferralPayments
}

export function useReferralPayments({
  pagination,
  status,
  referrerId,
  initialData,
}: UseReferralPaymentsProps) {
  // Only use initialData on the very first load (page 1, no filters)
  const isInitialLoad =
    pagination.pageIndex === 0 &&
    pagination.pageSize === 10 &&
    !status &&
    !referrerId

  return api.admin.referralPayments.list.useQuery(
    {
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      status,
      referrerId,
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
