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
import { ReferralWithdrawalStatus } from "@package/db"

import { useAdminContext } from "../../_contexts/adminContext"
import { useReferralPayments } from "../../_hooks/useReferralPayments"
import { referralPaymentsColumns } from "./referralPaymentsColumns"

import type { RouterOutputs } from "@package/api"

type PaginatedReferralPayments =
  RouterOutputs["admin"]["referralPayments"]["list"]
type ReferralPaymentsTableProps = {
  initialPaginatedReferralPaymentsData?: PaginatedReferralPayments
}

// Create status options from database enum with proper labels
const REFERRAL_PAYMENT_STATUS_LABELS: Record<ReferralWithdrawalStatus, string> =
  {
    [ReferralWithdrawalStatus.PENDING]: "Pending",
    [ReferralWithdrawalStatus.PROCESSING]: "Processing",
    [ReferralWithdrawalStatus.COMPLETED]: "Completed",
    [ReferralWithdrawalStatus.FAILED]: "Failed",
    [ReferralWithdrawalStatus.CANCELLED]: "Cancelled",
  }

const REFERRAL_PAYMENT_STATUSES = Object.entries(
  REFERRAL_PAYMENT_STATUS_LABELS
).map(([value, label]) => ({
  value: value as ReferralWithdrawalStatus,
  label,
}))

export function ReferralPaymentsTable({
  initialPaginatedReferralPaymentsData,
}: ReferralPaymentsTableProps) {
  const { pagination, setPagination } = useAdminContext()
  const [statusFilter, setStatusFilter] = useState<
    ReferralWithdrawalStatus | undefined
  >()
  const [referrerIdSearch, setReferrerIdSearch] = useState<string>("")
  const [debouncedReferrerId, setDebouncedReferrerId] = useState<string>("")

  // Debounce search input to reduce API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedReferrerId(referrerIdSearch)
    }, 2000) // 2 second debounce delay

    return () => clearTimeout(timer)
  }, [referrerIdSearch])

  // Reset pagination to page 1 when any filter changes
  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }, [statusFilter, debouncedReferrerId, setPagination])

  const referralPaymentsQuery = useReferralPayments({
    pagination,
    status: statusFilter,
    referrerId: debouncedReferrerId || undefined,
    initialData: initialPaginatedReferralPaymentsData,
  })

  if (referralPaymentsQuery.isLoading) {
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
                value === "ALL"
                  ? undefined
                  : (value as ReferralWithdrawalStatus)
              )
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              {REFERRAL_PAYMENT_STATUSES.map((status) => (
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
            Referrer ID Filter
          </Typography>
          <Input
            placeholder="Search by referrer ID..."
            value={referrerIdSearch}
            onChange={(event) => setReferrerIdSearch(event.target.value)}
          />
        </div>
      </section>

      {/* Results count */}
      <div className="text-sm text-muted-foreground">
        Showing {referralPaymentsQuery.data?.referralPayments.length ?? 0} of{" "}
        {referralPaymentsQuery.data?.totalCount ?? 0} referral payments
      </div>

      {/* Data Table */}
      <DataTable
        columnToggle
        showPagination
        columns={referralPaymentsColumns}
        data={referralPaymentsQuery.data?.referralPayments ?? []}
        customPagination={{
          pagination,
          setPagination,
          hasMore: referralPaymentsQuery.data?.pagination.hasMore || false,
          totalPages: referralPaymentsQuery.data?.pagination.totalPages || 0,
        }}
        initialState={{
          columnVisibility: {
            id: false,
            referrerId: false,
          },
        }}
      />
    </section>
  )
}
