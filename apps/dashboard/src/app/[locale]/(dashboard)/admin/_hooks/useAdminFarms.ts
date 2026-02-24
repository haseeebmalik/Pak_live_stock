/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order */
import { keepPreviousData } from "@tanstack/react-query"

import { api } from "@/lib/trpc/react"

import type { PaginationState } from "@tanstack/react-table"
import type { RouterOutputs } from "@package/api"
import type { FarmStatus } from "@package/db"

type PaginatedFarms = RouterOutputs["admin"]["farms"]["list"]

type UseAdminFarmsProps = {
  pagination: PaginationState
  search?: string
  status?: FarmStatus
  initialData?: PaginatedFarms
}

export function useAdminFarms({
  pagination,
  search,
  status,
  initialData,
}: UseAdminFarmsProps) {
  const isInitialLoad =
    pagination.pageIndex === 0 &&
    pagination.pageSize === 10 &&
    !search &&
    !status

  return api.admin.farms.list.useQuery(
    {
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      search: search || undefined,
      status,
    },
    {
      placeholderData: keepPreviousData,
      initialData: isInitialLoad ? initialData : undefined,
      refetchOnMount: true,
      refetchOnWindowFocus: false,
      staleTime: 0,
    }
  )
}
