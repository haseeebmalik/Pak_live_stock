/* eslint-disable react/jsx-sort-props, import/order, @typescript-eslint/no-unnecessary-condition */
"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Typography } from "@package/ui/typography"
import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { useToast } from "@package/ui/toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@package/ui/dialog"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Textarea } from "@package/ui/textarea"

import { formatDate } from "@/lib/buyerStatusAndDateUtils"
import { api } from "@/lib/trpc/react"
import { ReferralWithdrawalStatus } from "@package/db"

import type { ColumnDef } from "@tanstack/react-table"

export type ReferralPaymentRow = {
  id: string
  referrerId: string
  amount: string
  status: string
  paymentMethod: string
  accountNumber: string | null
  accountName: string | null
  qrCodeUrl: string | null
  transactionId: string | null
  failureReason: string | null
  requestedAt: Date
  processedAt: Date | null
  completedAt: Date | null
  createdAt: Date
  referrerName: string | null
  referrerPhone: string | null
  referrerCountryCode: string | null
  earningsCount: number
}

const formatStatus = (status: string) => {
  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (l) => l.toUpperCase())
}

const STATUS_BADGE_VARIANTS: Record<
  ReferralWithdrawalStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  [ReferralWithdrawalStatus.PENDING]: "outline",
  [ReferralWithdrawalStatus.PROCESSING]: "default",
  [ReferralWithdrawalStatus.COMPLETED]: "default",
  [ReferralWithdrawalStatus.FAILED]: "destructive",
  [ReferralWithdrawalStatus.CANCELLED]: "secondary",
}

// Component for status update dialog
function StatusUpdateDialog({
  withdrawalId,
  currentStatus,
}: {
  withdrawalId: string
  currentStatus: string
}) {
  const [open, setOpen] = useState(false)
  const [newStatus, setNewStatus] = useState<ReferralWithdrawalStatus>(
    currentStatus as ReferralWithdrawalStatus
  )
  const [transactionId, setTransactionId] = useState("")
  const [failureReason, setFailureReason] = useState("")
  const utils = api.useUtils()
  const { toast } = useToast()
  const { t } = useTranslation("common")

  const updateStatusMutation =
    api.admin.referralPayments.updateStatus.useMutation({
      onSuccess: async () => {
        await utils.admin.referralPayments.list.invalidate()
        toast({
          title: t("toast.statusUpdated"),
        })
        setOpen(false)
        setTransactionId("")
        setFailureReason("")
      },
      onError: (error) => {
        toast({
          variant: "destructive",
          title: t("toast.errorTitle"),
          description: error.message || t("toast.failedToUpdateStatus"),
        })
      },
    })

  const handleSubmit = () => {
    updateStatusMutation.mutate({
      withdrawalId,
      status: newStatus,
      transactionId: transactionId || undefined,
      failureReason: failureReason || undefined,
    })
  }

  const isProcessing = newStatus === ReferralWithdrawalStatus.PROCESSING
  const isCompleted = newStatus === ReferralWithdrawalStatus.COMPLETED
  const isFailed = newStatus === ReferralWithdrawalStatus.FAILED

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          Update Status
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Update Payment Status</DialogTitle>
          <DialogDescription>
            Update the status of this referral payment withdrawal.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={newStatus}
              onValueChange={(value) =>
                setNewStatus(value as ReferralWithdrawalStatus)
              }
            >
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="z-[100]">
                {Object.values(ReferralWithdrawalStatus).map((status) => (
                  <SelectItem key={status} value={status}>
                    {formatStatus(status)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {(isProcessing || isCompleted) && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="transactionId">
                Transaction ID{" "}
                {isCompleted && <span className="text-destructive">*</span>}
              </Label>
              <Input
                id="transactionId"
                placeholder="Enter transaction ID..."
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
              />
            </div>
          )}

          {isFailed && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="failureReason">Failure Reason</Label>
              <Textarea
                id="failureReason"
                placeholder="Enter reason for failure..."
                value={failureReason}
                onChange={(e) => setFailureReason(e.target.value)}
                rows={3}
              />
            </div>
          )}
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={updateStatusMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              updateStatusMutation.isPending ||
              (isCompleted && !transactionId.trim())
            }
            isLoading={updateStatusMutation.isPending}
          >
            Update Status
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export const referralPaymentsColumns: ColumnDef<ReferralPaymentRow>[] = [
  {
    accessorKey: "id",
    header: "Withdrawal ID",
    cell: ({ row }) => (
      <Typography className="font-mono text-xs" variant="muted">
        {row.getValue("id")}
      </Typography>
    ),
  },
  {
    accessorKey: "referrerId",
    header: "Referrer ID",
    cell: ({ row }) => (
      <Typography className="font-mono text-xs" variant="muted">
        {row.getValue("referrerId")}
      </Typography>
    ),
  },
  {
    accessorKey: "referrerName",
    header: "Referrer Name",
    cell: ({ row }) => {
      const referrerName = row.getValue("referrerName") as string | null
      return <Typography variant="muted">{referrerName || "-"}</Typography>
    },
  },
  {
    accessorKey: "referrerPhone",
    header: "Referrer Phone",
    cell: ({ row }) => {
      const referrerPhone = row.getValue("referrerPhone") as string | null
      const referrerCountryCode = row.original.referrerCountryCode || "+92"
      const formattedPhone = referrerPhone
        ? `${referrerCountryCode} ${referrerPhone}`
        : "-"
      return (
        <Typography variant="muted" className="font-mono text-sm">
          {formattedPhone}
        </Typography>
      )
    },
  },
  {
    accessorKey: "amount",
    header: "Amount",
    cell: ({ row }) => {
      const amount = row.getValue("amount") as string
      return (
        <Typography variant="muted" className="font-medium">
          PKR {amount}
        </Typography>
      )
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as ReferralWithdrawalStatus
      const variant = STATUS_BADGE_VARIANTS[status] || ("outline" as const)
      return (
        <Badge variant={variant} className="w-fit">
          {formatStatus(status)}
        </Badge>
      )
    },
  },
  {
    accessorKey: "paymentMethod",
    header: "Payment Method",
    cell: ({ row }) => {
      const paymentMethod = row.getValue("paymentMethod") as string
      return <Typography variant="muted">{paymentMethod}</Typography>
    },
  },
  {
    accessorKey: "accountNumber",
    header: "Account Number",
    cell: ({ row }) => {
      const accountNumber = row.getValue("accountNumber") as string | null
      return (
        <Typography variant="muted" className="font-mono text-sm">
          {accountNumber || "-"}
        </Typography>
      )
    },
  },
  {
    accessorKey: "accountName",
    header: "Account Name",
    cell: ({ row }) => {
      const accountName = row.getValue("accountName") as string | null
      return <Typography variant="muted">{accountName || "-"}</Typography>
    },
  },
  {
    accessorKey: "transactionId",
    header: "Transaction ID",
    cell: ({ row }) => {
      const transactionId = row.getValue("transactionId") as string | null
      return (
        <Typography variant="muted" className="font-mono text-xs">
          {transactionId || "-"}
        </Typography>
      )
    },
  },
  {
    accessorKey: "earningsCount",
    header: "Earnings Count",
    cell: ({ row }) => {
      const earningsCount = row.getValue("earningsCount") as number
      return <Typography variant="muted">{earningsCount}</Typography>
    },
  },
  {
    accessorKey: "requestedAt",
    header: "Requested At",
    cell: ({ row }) => (
      <Typography className="text-xs" variant="muted">
        {formatDate(row.getValue("requestedAt"))}
      </Typography>
    ),
  },
  {
    accessorKey: "processedAt",
    header: "Processed At",
    cell: ({ row }) => {
      const processedAt = row.getValue("processedAt") as Date | null
      return (
        <Typography className="text-xs" variant="muted">
          {processedAt ? formatDate(processedAt) : "-"}
        </Typography>
      )
    },
  },
  {
    accessorKey: "completedAt",
    header: "Completed At",
    cell: ({ row }) => {
      const completedAt = row.getValue("completedAt") as Date | null
      return (
        <Typography className="text-xs" variant="muted">
          {completedAt ? formatDate(completedAt) : "-"}
        </Typography>
      )
    },
  },
  {
    accessorKey: "failureReason",
    header: "Failure Reason",
    cell: ({ row }) => {
      const failureReason = row.getValue("failureReason") as string | null
      if (!failureReason) {
        return <Typography variant="muted">-</Typography>
      }
      return (
        <Typography variant="muted" className="max-w-[200px] truncate">
          {failureReason}
        </Typography>
      )
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const status = row.original.status as ReferralWithdrawalStatus
      const isCompleted = status === ReferralWithdrawalStatus.COMPLETED
      const isCancelled = status === ReferralWithdrawalStatus.CANCELLED

      if (isCompleted || isCancelled) {
        return (
          <Typography variant="muted" className="text-xs">
            No actions available
          </Typography>
        )
      }

      return (
        <StatusUpdateDialog
          withdrawalId={row.original.id}
          currentStatus={status}
        />
      )
    },
  },
]
