/* eslint-disable @typescript-eslint/no-unnecessary-condition */

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { DataTableColumnHeader } from "@package/ui/data-table"
import { useRouter } from "next/navigation"

import type { CustomerSupport } from "@package/db"
import type { ColumnDef } from "@tanstack/react-table"

import { useLocale } from "@/hooks/useLocale"
import { formatDate } from "@/lib/buyerStatusAndDateUtils"

function ViewTicketButton({ ticketId }: { ticketId: string }) {
  const router = useRouter()
  const { locale } = useLocale()

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={() => {
        router.push(`/${locale}/admin/support/${ticketId}`)
      }}
    >
      View Ticket
    </Button>
  )
}

export const supportTicketColumns: ColumnDef<CustomerSupport>[] = [
  {
    accessorKey: "id",
    id: "id",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Id" />
    ),
  },
  {
    accessorKey: "createdAt",
    id: "Created At",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created At" />
    ),
    cell: ({ row }) => {
      const ticket = row.original
      return formatDate(ticket.createdAt)
    },
  },
  {
    accessorKey: "name",
    id: "Name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Name" />
    ),
  },
  {
    accessorKey: "email",
    id: "Email",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Email" />
    ),
  },
  {
    accessorKey: "phone",
    id: "Phone",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Phone" />
    ),
  },
  {
    accessorKey: "subject",
    id: "Subject",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Subject" />
    ),
  },
  {
    accessorKey: "category",
    id: "Category",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Category" />
    ),
  },
  {
    accessorKey: "priority",
    id: "Priority",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Priority" />
    ),
    cell: ({ row }) => {
      const ticket = row.original
      const colorMap: Record<string, string> = {
        LOW: "bg-emerald-100 text-emerald-800",
        MEDIUM: "bg-blue-100 text-blue-800",
        HIGH: "bg-amber-100 text-amber-800",
        URGENT: "bg-red-100 text-red-800",
      }

      const color = colorMap[ticket.priority] ?? "bg-muted text-foreground"

      return (
        <Badge className={color} variant="outline">
          {ticket.priority}
        </Badge>
      )
    },
  },
  {
    accessorKey: "status",
    id: "Status",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => {
      const ticket = row.original
      const colorMap: Record<string, string> = {
        OPEN: "bg-emerald-100 text-emerald-800",
        IN_PROGRESS: "bg-blue-100 text-blue-800",
        RESOLVED: "bg-emerald-100 text-emerald-800",
        CLOSED: "bg-muted text-foreground",
        ESCALATED: "bg-red-100 text-red-800",
      }

      const color = colorMap[ticket.status] ?? "bg-muted text-foreground"

      return (
        <Badge className={color} variant="outline">
          {ticket.status}
        </Badge>
      )
    },
  },
  {
    accessorKey: "responseCount",
    id: "Responses",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Responses" />
    ),
  },
  {
    accessorKey: "lastResponseAt",
    id: "Last Response",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Last Response" />
    ),
    cell: ({ row }) => {
      const ticket = row.original
      if (!ticket.lastResponseAt) return null
      return formatDate(ticket.lastResponseAt)
    },
  },
  {
    accessorKey: "source",
    id: "Source",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Source" />
    ),
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const ticket = row.original
      return <ViewTicketButton ticketId={ticket.id} />
    },
  },
]
