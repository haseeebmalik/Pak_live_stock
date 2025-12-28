/* eslint-disable react/jsx-sort-props, import/order, sort-imports, @typescript-eslint/no-unnecessary-condition */
"use client"

import { useState } from "react"

import { Typography } from "@package/ui/typography"
import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Copy, Check } from "lucide-react"
import { useToast } from "@package/ui/toast"

import { formatDate } from "@/lib/buyerStatusAndDateUtils"
import { ReferralEarningStatus, ReferralType } from "@package/db"

import type { ColumnDef } from "@tanstack/react-table"

// Component for copyable referrer ID
function CopyableReferrerId({ referrerId }: { referrerId: string }) {
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referrerId)
      setCopied(true)
      toast({
        variant: "success",
        title: "Copied!",
        description: "Referrer ID copied to clipboard",
      })
      setTimeout(() => setCopied(false), 2000)
    } catch (_err) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to copy referrer ID",
      })
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Typography className="font-mono text-xs" variant="muted">
        {referrerId}
      </Typography>
      <Button
        className="h-6 w-6 p-0"
        size="sm"
        title={copied ? "Copied!" : "Copy referrer ID"}
        variant="ghost"
        onClick={handleCopy}
      >
        {copied ? (
          <Check className="h-3 w-3 text-green-600" />
        ) : (
          <Copy className="h-3 w-3 text-muted-foreground" />
        )}
      </Button>
    </div>
  )
}

export type ReferralEarningRow = {
  id: string
  referrerId: string
  referralId: string
  orderId: string
  referralType: string
  amount: string
  status: string
  earnedAt: Date
  processedAt: Date | null
  createdAt: Date
  withdrawalId: string | null
  referrerName: string | null
  referrerPhone: string | null
  referrerCountryCode: string | null
  orderProductType: string
  orderQuantity: string
  orderTotalAmount: string | null
}

const formatStatus = (status: string) => {
  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (l) => l.toUpperCase())
}

const STATUS_BADGE_VARIANTS: Record<
  ReferralEarningStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  [ReferralEarningStatus.EARNED]: "outline",
  [ReferralEarningStatus.PROCESSED]: "default",
  [ReferralEarningStatus.CANCELLED]: "destructive",
}

const REFERRAL_TYPE_LABELS: Record<ReferralType, string> = {
  [ReferralType.SELLER]: "Seller",
  [ReferralType.BUYER]: "Buyer",
}

export const referralEarningsColumns: ColumnDef<ReferralEarningRow>[] = [
  {
    accessorKey: "id",
    header: "Earning ID",
    cell: ({ row }) => (
      <Typography className="font-mono text-xs" variant="muted">
        {row.getValue("id")}
      </Typography>
    ),
  },
  {
    accessorKey: "referrerId",
    header: "Referrer ID",
    cell: ({ row }) => {
      const referrerId = row.getValue("referrerId") as string
      return <CopyableReferrerId referrerId={referrerId} />
    },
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
    accessorKey: "orderId",
    header: "Order ID",
    cell: ({ row }) => (
      <Typography className="font-mono text-xs" variant="muted">
        {row.getValue("orderId")}
      </Typography>
    ),
  },
  {
    accessorKey: "referralType",
    header: "Referral Type",
    cell: ({ row }) => {
      const referralType = row.getValue("referralType") as ReferralType
      return (
        <Badge variant="outline" className="w-fit">
          {REFERRAL_TYPE_LABELS[referralType] || referralType}
        </Badge>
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
      const status = row.getValue("status") as ReferralEarningStatus
      const variant = STATUS_BADGE_VARIANTS[status] || ("outline" as const)
      return (
        <Badge variant={variant} className="w-fit">
          {formatStatus(status)}
        </Badge>
      )
    },
  },
  {
    accessorKey: "orderProductType",
    header: "Product Type",
    cell: ({ row }) => {
      const productType = row.getValue("orderProductType") as string
      return <Typography variant="muted">{productType}</Typography>
    },
  },
  {
    accessorKey: "orderQuantity",
    header: "Order Quantity",
    cell: ({ row }) => {
      const quantity = row.getValue("orderQuantity") as string
      return <Typography variant="muted">{quantity}</Typography>
    },
  },
  {
    accessorKey: "orderTotalAmount",
    header: "Order Total",
    cell: ({ row }) => {
      const totalAmount = row.getValue("orderTotalAmount") as string | null
      return (
        <Typography variant="muted">
          {totalAmount ? `PKR ${totalAmount}` : "-"}
        </Typography>
      )
    },
  },
  {
    accessorKey: "earnedAt",
    header: "Earned At",
    cell: ({ row }) => (
      <Typography className="text-xs" variant="muted">
        {formatDate(row.getValue("earnedAt"))}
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
    accessorKey: "withdrawalId",
    header: "Withdrawal ID",
    cell: ({ row }) => {
      const withdrawalId = row.getValue("withdrawalId") as string | null
      if (!withdrawalId) {
        return <Typography variant="muted">-</Typography>
      }
      return (
        <Typography className="font-mono text-xs" variant="muted">
          {withdrawalId}
        </Typography>
      )
    },
  },
]
