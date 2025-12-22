/* eslint-disable react/jsx-sort-props, import/order */
"use client"

import { Typography } from "@package/ui/typography"
import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { useToast } from "@package/ui/toast"

import { formatDate } from "@/lib/buyerStatusAndDateUtils"
import { api } from "@/lib/trpc/react"

import type { ColumnDef } from "@tanstack/react-table"

export type PaymentCycleRow = {
  id: string
  sellerId: string
  payableAmount: string
  status: string
  dueDate: Date
  createdAt: Date
  isNotified: boolean
  notifiedDate: Date | null
  sellerName: string | null
  sellerPhone: string | null
  sellerCountryCode: string | null
  isOverdue: boolean
  overdueDays: number
  lateFee: number
}

const formatStatus = (status: string) => {
  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (l) => l.toUpperCase())
}

// Component for notification button
function NotificationButton({ cycleId }: { cycleId: string }) {
  const utils = api.useUtils()
  const { toast } = useToast()

  const markAsNotifiedMutation =
    api.admin.paymentCycles.markAsNotified.useMutation({
      onSuccess: async () => {
        await utils.admin.paymentCycles.list.invalidate()
        toast({
          variant: "success",
          title: "Success",
          description: "Payment cycle marked as notified successfully!",
        })
      },
      onError: (error) => {
        toast({
          variant: "destructive",
          title: "Error",
          description: error.message || "Failed to mark as notified",
        })
      },
    })

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={() => markAsNotifiedMutation.mutate({ cycleId })}
      disabled={markAsNotifiedMutation.isPending}
      isLoading={markAsNotifiedMutation.isPending}
    >
      Mark as Notified
    </Button>
  )
}

export const paymentCyclesColumns: ColumnDef<PaymentCycleRow>[] = [
  {
    accessorKey: "id",
    header: "Cycle ID",
    cell: ({ row }) => (
      <Typography className="font-mono text-xs" variant="muted">
        {row.getValue("id")}
      </Typography>
    ),
  },
  {
    accessorKey: "sellerId",
    header: "Seller ID",
    cell: ({ row }) => (
      <Typography className="font-mono text-xs" variant="muted">
        {row.getValue("sellerId")}
      </Typography>
    ),
  },
  {
    accessorKey: "sellerName",
    header: "Seller Name",
    cell: ({ row }) => {
      const sellerName = row.getValue("sellerName") as string | null
      return <Typography variant="muted">{sellerName || "-"}</Typography>
    },
  },
  {
    accessorKey: "sellerPhone",
    header: "Seller Phone",
    cell: ({ row }) => {
      const sellerPhone = row.getValue("sellerPhone") as string | null
      const sellerCountryCode = row.original.sellerCountryCode || "+92"
      const formattedPhone = sellerPhone
        ? `${sellerCountryCode} ${sellerPhone}`
        : "-"
      return (
        <Typography variant="muted" className="font-mono text-sm">
          {formattedPhone}
        </Typography>
      )
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string
      return <Typography variant="muted">{formatStatus(status)}</Typography>
    },
  },
  {
    accessorKey: "payableAmount",
    header: "Payable Amount",
    cell: ({ row }) => {
      const amount = row.getValue("payableAmount") as string
      return (
        <Typography variant="muted" className="font-medium">
          PKR {amount}
        </Typography>
      )
    },
  },
  {
    accessorKey: "dueDate",
    header: "Due Date",
    cell: ({ row }) => {
      const dueDate = row.getValue("dueDate") as Date
      const isOverdue = row.original.isOverdue
      return (
        <div className="flex flex-col">
          <Typography
            variant="muted"
            className={isOverdue ? "font-medium text-destructive" : ""}
          >
            {formatDate(dueDate)}
          </Typography>
          {isOverdue && (
            <Badge variant="destructive" className="mt-1 w-fit">
              Overdue
            </Badge>
          )}
        </div>
      )
    },
  },
  {
    accessorKey: "overdueDays",
    header: "Days Overdue",
    cell: ({ row }) => {
      const overdueDays = row.getValue("overdueDays") as number
      const isOverdue = row.original.isOverdue
      if (!isOverdue || overdueDays === 0) {
        return <Typography variant="muted">-</Typography>
      }
      return (
        <Typography variant="muted" className="font-medium text-destructive">
          {overdueDays} {overdueDays === 1 ? "day" : "days"}
        </Typography>
      )
    },
  },
  {
    accessorKey: "lateFee",
    header: "Late Fee",
    cell: ({ row }) => {
      const lateFee = row.getValue("lateFee") as number
      if (lateFee === 0) {
        return <Typography variant="muted">-</Typography>
      }
      return (
        <Typography variant="muted" className="font-medium text-destructive">
          PKR {lateFee.toFixed(2)}
        </Typography>
      )
    },
  },
  {
    accessorKey: "createdAt",
    header: "Created At",
    cell: ({ row }) => (
      <Typography className="text-xs" variant="muted">
        {formatDate(row.getValue("createdAt"))}
      </Typography>
    ),
  },
  {
    accessorKey: "isNotified",
    header: "Notification Status",
    cell: ({ row }) => {
      const isNotified = row.getValue("isNotified") as boolean
      const notifiedDate = row.original.notifiedDate as Date | null
      return (
        <div className="flex flex-col gap-1">
          {isNotified ? (
            <>
              <Badge variant="default" className="w-fit">
                Notified
              </Badge>
              {notifiedDate && (
                <Typography className="text-xs" variant="muted">
                  {formatDate(notifiedDate)}
                </Typography>
              )}
            </>
          ) : (
            <Badge variant="outline" className="w-fit">
              Not Notified
            </Badge>
          )}
        </div>
      )
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const isNotified = row.getValue("isNotified") as boolean
      if (isNotified) {
        return (
          <Typography variant="muted" className="text-xs">
            Already notified
          </Typography>
        )
      }
      return <NotificationButton cycleId={row.original.id} />
    },
  },
]
