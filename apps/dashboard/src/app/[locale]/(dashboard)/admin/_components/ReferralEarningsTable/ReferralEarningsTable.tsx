/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order, react/jsx-sort-props*/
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
import { ReferralEarningStatus } from "@package/db"

import { useAdminContext } from "../../_contexts/adminContext"
import { useReferralEarnings } from "../../_hooks/useReferralEarnings"
import { referralEarningsColumns } from "./referralEarningsColumns"

import type { RouterOutputs } from "@package/api"

type PaginatedReferralEarnings =
  RouterOutputs["admin"]["referralEarnings"]["list"]
type ReferralEarningsTableProps = {
  initialPaginatedReferralEarningsData?: PaginatedReferralEarnings
}

// Create status options from database enum with proper labels
const REFERRAL_EARNING_STATUS_LABELS: Record<ReferralEarningStatus, string> = {
  [ReferralEarningStatus.EARNED]: "Earned",
  [ReferralEarningStatus.PROCESSED]: "Processed",
  [ReferralEarningStatus.CANCELLED]: "Cancelled",
}

const REFERRAL_EARNING_STATUSES = Object.entries(
  REFERRAL_EARNING_STATUS_LABELS
).map(([value, label]) => ({
  value: value as ReferralEarningStatus,
  label,
}))

export function ReferralEarningsTable({
  initialPaginatedReferralEarningsData,
}: ReferralEarningsTableProps) {
  const { pagination, setPagination } = useAdminContext()
  const [statusFilter, setStatusFilter] = useState<
    ReferralEarningStatus | undefined
  >()
  const [referrerIdSearch, setReferrerIdSearch] = useState<string>("")
  const [debouncedReferrerId, setDebouncedReferrerId] = useState<string>("")
  const [minPendingAmountInput, setMinPendingAmountInput] = useState<string>("")
  const [debouncedMinPendingAmount, setDebouncedMinPendingAmount] = useState<
    number | undefined
  >()

  // Debounce search input to reduce API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedReferrerId(referrerIdSearch)
    }, 2000) // 2 second debounce delay

    return () => clearTimeout(timer)
  }, [referrerIdSearch])

  // Debounce min pending amount input
  useEffect(() => {
    const timer = setTimeout(() => {
      const value = parseFloat(minPendingAmountInput)
      setDebouncedMinPendingAmount(
        minPendingAmountInput.trim() && !isNaN(value) && value > 0
          ? value
          : undefined
      )
    }, 1500) // 1.5 second debounce delay

    return () => clearTimeout(timer)
  }, [minPendingAmountInput])

  // Reset pagination to page 1 when any filter changes
  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }, [
    statusFilter,
    debouncedReferrerId,
    debouncedMinPendingAmount,
    setPagination,
  ])

  const referralEarningsQuery = useReferralEarnings({
    pagination,
    status: statusFilter,
    referrerId: debouncedReferrerId || undefined,
    minPendingAmount: debouncedMinPendingAmount,
    initialData: initialPaginatedReferralEarningsData,
  })

  if (referralEarningsQuery.isLoading) {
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
                value === "ALL" ? undefined : (value as ReferralEarningStatus)
              )
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              {REFERRAL_EARNING_STATUSES.map((status) => (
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

        <div className="flex min-w-[200px] flex-1 flex-col gap-1">
          <Typography
            className="text-xs uppercase tracking-wide"
            variant="muted"
          >
            Min Pending Amount (PKR)
          </Typography>
          <Input
            type="number"
            placeholder="e.g., 1000"
            value={minPendingAmountInput}
            onChange={(event) => setMinPendingAmountInput(event.target.value)}
            min="0"
            step="0.01"
          />
          <Typography className="text-xs" variant="muted">
            Show referrals with pending earnings ≥ this amount
          </Typography>
        </div>
      </section>

      {/* Results count */}
      <div className="text-sm text-muted-foreground">
        Showing {referralEarningsQuery.data?.referralEarnings.length ?? 0} of{" "}
        {referralEarningsQuery.data?.totalCount ?? 0} referral earnings
      </div>

      {/* Data Table */}
      <DataTable
        columnToggle
        showPagination
        columns={referralEarningsColumns}
        data={referralEarningsQuery.data?.referralEarnings ?? []}
        customPagination={{
          pagination,
          setPagination,
          hasMore: referralEarningsQuery.data?.pagination.hasMore || false,
          totalPages: referralEarningsQuery.data?.pagination.totalPages || 0,
        }}
        initialState={{
          columnVisibility: {
            id: false,
            referrerId: true, // Show referrer ID so admins can easily copy it
            referralId: false,
          },
        }}
      />
    </section>
  )
}
