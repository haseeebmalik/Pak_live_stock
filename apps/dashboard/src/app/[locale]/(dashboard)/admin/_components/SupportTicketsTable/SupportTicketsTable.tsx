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

import type { PaginatedSupportTickets } from "../../_types"

import { supportTicketColumns } from "./SupportTicketsTableColumns"
import { useAdminContext } from "../../_contexts/adminContext"
import { useSupportTickets } from "../../_hooks/useSupportTickets"

type SupportTicketsTableProps = {
  initialPaginatedSupportTickets: PaginatedSupportTickets
}

export function SupportTicketsTable({
  initialPaginatedSupportTickets,
}: SupportTicketsTableProps) {
  const { pagination, setPagination } = useAdminContext()
  const [statusFilter, setStatusFilter] = useState<string | undefined>()
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>()
  const [priorityFilter, setPriorityFilter] = useState<string | undefined>()
  const [search, setSearch] = useState<string>("")
  const [debouncedSearch, setDebouncedSearch] = useState<string>("")

  // Debounce search input to reduce API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 2000) // 2 second debounce delay

    return () => clearTimeout(timer)
  }, [search])

  // Reset pagination to page 1 when any filter changes
  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }))
  }, [
    statusFilter,
    categoryFilter,
    priorityFilter,
    debouncedSearch,
    setPagination,
  ])

  const ticketsQuery = useSupportTickets({
    pagination,
    initialData: initialPaginatedSupportTickets,
    filters: {
      status: statusFilter,
      category: categoryFilter,
      priority: priorityFilter,
      search: debouncedSearch || undefined,
    },
  })

  if (ticketsQuery.isLoading) {
    return <Spinner />
  }

  return (
    <section className="flex flex-col gap-6">
      <section className="flex flex-wrap items-center gap-4">
        <div className="flex flex-col gap-1">
          <Typography
            className="text-xs uppercase tracking-wide"
            variant="muted"
          >
            Status
          </Typography>
          <Select
            value={statusFilter ?? "ALL"}
            onValueChange={(value) =>
              setStatusFilter(value === "ALL" ? undefined : value)
            }
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All</SelectItem>
              <SelectItem value="OPEN">Open</SelectItem>
              <SelectItem value="IN_PROGRESS">In progress</SelectItem>
              <SelectItem value="RESOLVED">Resolved</SelectItem>
              <SelectItem value="CLOSED">Closed</SelectItem>
              <SelectItem value="ESCALATED">Escalated</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1">
          <Typography
            className="text-xs uppercase tracking-wide"
            variant="muted"
          >
            Category
          </Typography>
          <Select
            value={categoryFilter ?? "ALL"}
            onValueChange={(value) =>
              setCategoryFilter(value === "ALL" ? undefined : value)
            }
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All</SelectItem>
              <SelectItem value="GENERAL">General</SelectItem>
              <SelectItem value="TECHNICAL">Technical</SelectItem>
              <SelectItem value="PAYMENTS">Payments</SelectItem>
              <SelectItem value="PARTNERSHIP">Partnership</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1">
          <Typography
            className="text-xs uppercase tracking-wide"
            variant="muted"
          >
            Priority
          </Typography>
          <Select
            value={priorityFilter ?? "ALL"}
            onValueChange={(value) =>
              setPriorityFilter(value === "ALL" ? undefined : value)
            }
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All</SelectItem>
              <SelectItem value="LOW">Low</SelectItem>
              <SelectItem value="MEDIUM">Medium</SelectItem>
              <SelectItem value="HIGH">High</SelectItem>
              <SelectItem value="URGENT">Urgent</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex min-w-[200px] flex-1 flex-col gap-1">
          <Typography
            className="text-xs uppercase tracking-wide"
            variant="muted"
          >
            Search
          </Typography>
          <Input
            placeholder="Search by email or phone..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </section>

      <DataTable
        columnToggle
        showPagination
        columns={supportTicketColumns}
        data={ticketsQuery.data?.tickets ?? []}
        customPagination={{
          pagination,
          setPagination,
          hasMore: ticketsQuery.data?.pagination.hasMore || false,
          totalPages: ticketsQuery.data?.pagination.totalPages || 0,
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
