/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order, react/jsx-sort-props*/
"use client"

import { Button } from "@package/ui/button"
import { Spinner } from "@package/ui/spinner"
import { Typography } from "@package/ui/typography"
import { OrderStatus } from "@package/db"

import { formatDate } from "@/lib/buyerStatusAndDateUtils"
import { api } from "@/lib/trpc/react"

import { ViewOrderBidsDialog } from "../ViewOrderBidsDialog/ViewOrderBidsDialog"

import type { ColumnDef } from "@tanstack/react-table"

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

      return (
        <div className="flex items-center gap-2">
          <ViewOrderBidsDialog orderId={orderId} />
          {isAdminCreated && isPending && (
            <ConfirmOrderButton orderId={orderId} />
          )}
        </div>
      )
    },
  },
]

function ConfirmOrderButton({ orderId }: { orderId: string }) {
  const utils = api.useUtils()

  const confirmOrderMutation = api.admin.orders.confirmOrder.useMutation({
    onSuccess: () => {
      // Invalidate and refetch orders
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
