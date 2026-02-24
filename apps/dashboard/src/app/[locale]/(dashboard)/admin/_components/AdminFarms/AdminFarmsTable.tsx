"use client"

/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order */
import { useMemo, useState } from "react"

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
import { FarmStatus } from "@package/db"
import { Search } from "lucide-react"

import type { RouterOutputs } from "@package/api"

import { useAdminContext } from "../../_contexts/adminContext"
import { useAdminFarms } from "../../_hooks/useAdminFarms"
import { adminFarmsColumns } from "./adminFarmsColumns"

type PaginatedFarms = RouterOutputs["admin"]["farms"]["list"]

type AdminFarmsTableProps = {
  initialPaginatedFarmsData: PaginatedFarms
}

const FARM_STATUS_LABELS: Record<FarmStatus, string> = {
  [FarmStatus.ACTIVE]: "Active",
  [FarmStatus.INACTIVE]: "Inactive",
  [FarmStatus.SUSPENDED]: "Suspended",
}

const FARM_STATUSES = Object.entries(FARM_STATUS_LABELS).map(
  ([value, label]) => ({
    value: value as FarmStatus,
    label,
  })
)

export function AdminFarmsTable({
  initialPaginatedFarmsData,
}: AdminFarmsTableProps) {
  const { pagination, setPagination } = useAdminContext()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<FarmStatus | undefined>()

  const farmsQuery = useAdminFarms({
    pagination,
    search,
    status: statusFilter,
    initialData: initialPaginatedFarmsData,
  })

  const farms = farmsQuery.data?.farms ?? []
  const totalCount = farmsQuery.data?.totalCount ?? 0

  const statusSummary = useMemo(() => {
    const active = farms.filter((farm) => farm.farmStatus === "ACTIVE").length
    const inactive = farms.filter(
      (farm) => farm.farmStatus === "INACTIVE"
    ).length
    const suspended = farms.filter(
      (farm) => farm.farmStatus === "SUSPENDED"
    ).length

    return { active, inactive, suspended }
  }, [farms])

  if (farmsQuery.isLoading) {
    return <Spinner />
  }

  return (
    <section className="flex flex-col gap-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:flex-wrap">
        <div className="flex min-w-[220px] flex-1 flex-col gap-1">
          <Typography
            className="text-xs uppercase tracking-wide"
            variant="muted"
          >
            Search
          </Typography>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search by farm name, owner, or phone"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPagination((prev) => ({ ...prev, pageIndex: 0 }))
              }}
            />
          </div>
        </div>

        <div className="flex min-w-[200px] flex-1 flex-col gap-1">
          <Typography
            className="text-xs uppercase tracking-wide"
            variant="muted"
          >
            Status
          </Typography>
          <Select
            value={statusFilter ?? "ALL"}
            onValueChange={(value) => {
              setStatusFilter(
                value === "ALL" ? undefined : (value as FarmStatus)
              )
              setPagination((prev) => ({ ...prev, pageIndex: 0 }))
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All statuses</SelectItem>
              {FARM_STATUSES.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex min-w-[220px] flex-1 flex-col gap-1">
          <Typography
            className="text-xs uppercase tracking-wide"
            variant="muted"
          >
            Summary
          </Typography>
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span>Active: {statusSummary.active}</span>
            <span>Inactive: {statusSummary.inactive}</span>
            <span>Suspended: {statusSummary.suspended}</span>
          </div>
        </div>
      </section>

      <div className="text-sm text-muted-foreground">
        Showing {farms.length} of {totalCount} farms
      </div>

      <DataTable
        columnToggle
        showPagination
        columns={adminFarmsColumns}
        data={farms}
        customPagination={{
          pagination,
          setPagination,
          hasMore: farmsQuery.data?.pagination.hasMore || false,
          totalPages: farmsQuery.data?.pagination.totalPages || 0,
        }}
        initialState={{
          columnVisibility: {
            id: false,
          },
        }}
      />
    </section>
  )
}
