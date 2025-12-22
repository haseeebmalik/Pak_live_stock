/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order*/
"use client"

import { Typography } from "@package/ui/typography"

import { formatDate } from "@/lib/buyerStatusAndDateUtils"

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
]
