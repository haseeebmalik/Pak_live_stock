/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order, react/jsx-sort-props*/
"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@package/ui/dialog"
import { Label } from "@package/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Spinner } from "@package/ui/spinner"
import { Textarea } from "@package/ui/textarea"
import { Typography } from "@package/ui/typography"
import { OrderStatus } from "@package/db"

import { formatDate } from "@/lib/buyerStatusAndDateUtils"
import { api } from "@/lib/trpc/react"

import { ViewOrderBidsDialog } from "../ViewOrderBidsDialog/ViewOrderBidsDialog"

import type { ColumnDef } from "@tanstack/react-table"

const CANCEL_REASON_OPTIONS: { value: string; label: string }[] = [
  { value: "ADMIN_CANCELLED", label: "Admin cancelled" },
  { value: "FRAUD", label: "Fraud / Invalid order" },
  { value: "BUYER_REQUEST", label: "Buyer request" },
  { value: "SELLER_REQUEST", label: "Seller request" },
  { value: "REPORTED_ISSUE", label: "Reported issue" },
  { value: "OTHER", label: "Other" },
]

export type OrderRow = {
  id: string
  status: string
  sellerId: string | null
  buyerId: string
  createdAt: Date
  pricePerUnit: string | null
  quantity: string
  deliveryProvince: string
  buyerName: string | null
  buyerEmail: string | null
  sellerName: string | null
  sellerEmail: string | null
  farmName: string | null
  productType: string
  totalAmount: string | null
  isAdminCreated: boolean
}

const formatStatus = (status: string) => {
  return status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (l) => l.toUpperCase())
}

export const ordersColumns: ColumnDef<OrderRow>[] = [
  {
    accessorKey: "id",
    header: "Order ID",
    cell: ({ row }) => (
      <Typography className="font-mono text-xs" variant="muted">
        {row.getValue("id")}
      </Typography>
    ),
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
    accessorKey: "isAdminCreated",
    header: "Order Type",
    cell: ({ row }) => {
      const isAdminCreated = row.getValue("isAdminCreated") as boolean
      return (
        <Typography
          variant="muted"
          className={
            isAdminCreated
              ? "font-medium text-orange-600 dark:text-orange-400"
              : "font-medium text-blue-600 dark:text-blue-400"
          }
        >
          {isAdminCreated ? "Admin Generated" : "Real"}
        </Typography>
      )
    },
  },
  {
    accessorKey: "productType",
    header: "Product Type",
    cell: ({ row }) => (
      <Typography variant="muted">
        {(row.getValue("productType") as string)
          .replace(/_/g, " ")
          .toLowerCase()
          .replace(/\b\w/g, (l) => l.toUpperCase())}
      </Typography>
    ),
  },
  {
    accessorKey: "quantity",
    header: "Quantity",
    cell: ({ row }) => (
      <Typography variant="muted">{row.getValue("quantity")}</Typography>
    ),
  },
  {
    accessorKey: "pricePerUnit",
    header: "Price/Unit",
    cell: ({ row }) => {
      const price = row.getValue("pricePerUnit") as string | null
      return (
        <Typography variant="muted">
          {price ? `PKR ${price}` : "N/A"}
        </Typography>
      )
    },
  },
  {
    accessorKey: "totalAmount",
    header: "Total Amount",
    cell: ({ row }) => {
      const total = row.getValue("totalAmount") as string | null
      return (
        <Typography variant="muted">
          {total ? `PKR ${total}` : "N/A"}
        </Typography>
      )
    },
  },
  {
    accessorKey: "buyerName",
    header: "Buyer",
    cell: ({ row }) => (
      <div className="flex flex-col">
        <Typography className="font-medium">
          {row.getValue("buyerName") || "N/A"}
        </Typography>
        <Typography className="text-xs" variant="muted">
          {row.original.buyerEmail || "N/A"}
        </Typography>
      </div>
    ),
  },
  {
    accessorKey: "sellerName",
    header: "Seller",
    cell: ({ row }) => {
      const sellerName = row.getValue("sellerName") as string | null
      const sellerEmail = row.original.sellerEmail
      const farmName = row.original.farmName

      if (!sellerName) {
        return <Typography variant="muted">No seller assigned</Typography>
      }

      return (
        <div className="flex flex-col">
          <Typography className="font-medium">{sellerName}</Typography>
          <Typography className="text-xs" variant="muted">
            {sellerEmail}
          </Typography>
          {farmName && (
            <Typography className="text-xs" variant="muted">
              Farm: {farmName}
            </Typography>
          )}
        </div>
      )
    },
  },
  {
    accessorKey: "deliveryProvince",
    header: "Province",
    cell: ({ row }) => (
      <Typography variant="muted">
        {row.getValue("deliveryProvince")}
      </Typography>
    ),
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
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const orderId = row.original.id
      const status = row.original.status
      const isAdminCreated = row.original.isAdminCreated
      const isPending = status === OrderStatus.ORDER_PENDING
      const canCancel =
        status !== OrderStatus.ORDER_CANCELLED &&
        status !== OrderStatus.ORDER_PENDING &&
        status !== OrderStatus.ORDER_EXPIRED &&
        status !== OrderStatus.ORDER_DELIVERED

      return (
        <div className="flex items-center gap-2">
          <ViewOrderBidsDialog orderId={orderId} />
          {isAdminCreated && isPending && (
            <ConfirmOrderButton orderId={orderId} />
          )}
          {canCancel && <CancelOrderButton orderId={orderId} />}
        </div>
      )
    },
  },
]

function ConfirmOrderButton({ orderId }: { orderId: string }) {
  const utils = api.useUtils()

  const confirmOrderMutation = api.admin.orders.confirmOrder.useMutation({
    onSuccess: () => {
      void utils.admin.orders.list.invalidate()
    },
  })

  return (
    <Button
      onClick={() => {
        if (
          confirm(
            `Are you sure you want to confirm this order? This will update the order status to CONFIRMED with default pricing.`
          )
        ) {
          confirmOrderMutation.mutate({ orderId })
        }
      }}
      disabled={confirmOrderMutation.isPending}
      variant="default"
      size="sm"
    >
      {confirmOrderMutation.isPending ? (
        <>
          <Spinner className="mr-2 h-4 w-4" />
          Confirming...
        </>
      ) : (
        "Confirm Order"
      )}
    </Button>
  )
}

function CancelOrderButton({ orderId }: { orderId: string }) {
  const utils = api.useUtils()
  const [open, setOpen] = useState(false)
  const [reasonCategory, setReasonCategory] = useState("")
  const [additionalContext, setAdditionalContext] = useState("")

  const cancelOrderMutation = api.admin.orders.cancelOrder.useMutation({
    onSuccess: () => {
      setOpen(false)
      setReasonCategory("")
      setAdditionalContext("")
      void utils.admin.orders.list.invalidate()
    },
  })

  const handleSubmit = () => {
    if (!reasonCategory.trim()) return
    cancelOrderMutation.mutate({
      orderId,
      reasonCategory: reasonCategory.trim(),
      additionalContext: additionalContext.trim() || undefined,
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive" size="sm">
          Cancel Order
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Cancel order</DialogTitle>
          <DialogDescription>
            Mark this order as cancelled. You must provide a reason. Capacity
            will be restored to the farm/flock, and the order will be excluded
            from seller earnings and flock analytics.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="cancel-reason">Reason (required)</Label>
            <Select
              value={reasonCategory}
              onValueChange={setReasonCategory}
              required
            >
              <SelectTrigger id="cancel-reason">
                <SelectValue placeholder="Select reason" />
              </SelectTrigger>
              <SelectContent>
                {CANCEL_REASON_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="cancel-context">
              Additional details (optional)
            </Label>
            <Textarea
              id="cancel-context"
              placeholder="Any extra context for this cancellation..."
              value={additionalContext}
              onChange={(e) => setAdditionalContext(e.target.value)}
              rows={3}
              className="resize-none"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={cancelOrderMutation.isPending}
          >
            Close
          </Button>
          <Button
            variant="destructive"
            onClick={handleSubmit}
            disabled={!reasonCategory.trim() || cancelOrderMutation.isPending}
          >
            {cancelOrderMutation.isPending ? (
              <>
                <Spinner className="mr-2 h-4 w-4" />
                Cancelling...
              </>
            ) : (
              "Cancel order"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
