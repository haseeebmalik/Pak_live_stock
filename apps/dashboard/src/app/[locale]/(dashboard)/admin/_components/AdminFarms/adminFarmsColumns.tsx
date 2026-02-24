/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order,  react/jsx-sort-props, no-nested-ternary */
import type { ColumnDef } from "@tanstack/react-table"

import { Button } from "@package/ui/button"
import { Badge } from "@package/ui/badge"
import { Copy } from "lucide-react"

import type { RouterOutputs } from "@package/api"

import { AdminFarmDetailDialog } from "./adminFarmDetailDialog"

type FarmRow = RouterOutputs["admin"]["farms"]["list"]["farms"][number]

const formatCapacityKg = (farm: FarmRow): string => {
  if (farm.capacityUnit !== "KG") {
    return "-"
  }

  if (farm.capacityMode === "ONE_TIME") {
    return farm.availableSellingCapacity
      ? Number(farm.availableSellingCapacity).toLocaleString() + " kg"
      : "0 kg"
  }

  return farm.availableDailyCapacity
    ? Number(farm.availableDailyCapacity).toLocaleString() + " kg/day"
    : "0 kg/day"
}

export const adminFarmsColumns: Array<ColumnDef<FarmRow>> = [
  {
    accessorKey: "name",
    header: "Farm Name",
  },
  {
    accessorKey: "ownerName",
    header: "Owner Name",
    cell: ({ row }) => row.original.ownerName ?? "—",
  },
  {
    accessorKey: "ownerEmail",
    header: "Owner Email",
    cell: ({ row }) => {
      const email = row.original.ownerEmail
      if (!email) return "—"

      return (
        <div className="flex items-center gap-2">
          <span className="truncate max-w-[180px]" title={email}>
            {email}
          </span>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-7"
            onClick={() => {
              void navigator.clipboard.writeText(email)
            }}
          >
            <Copy className="size-3.5" />
          </Button>
        </div>
      )
    },
  },
  {
    accessorKey: "ownerPhone",
    header: "Owner Number",
    cell: ({ row }) => {
      const phone = row.original.ownerPhone
      if (!phone) return "—"

      return (
        <div className="flex items-center gap-2">
          <span>{phone}</span>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-7"
            onClick={() => {
              void navigator.clipboard.writeText(phone)
            }}
          >
            <Copy className="size-3.5" />
          </Button>
        </div>
      )
    },
  },
  {
    id: "location",
    header: "Location",
    cell: ({ row }) => {
      const farm = row.original
      return `${farm.tehsil}, ${farm.district}, ${farm.province}`
    },
  },
  {
    id: "capacity",
    header: "Current Selling Capacity",
    cell: ({ row }) => formatCapacityKg(row.original),
  },
  {
    accessorKey: "farmStatus",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.farmStatus
      const variant =
        status === "ACTIVE"
          ? "default"
          : status === "SUSPENDED"
            ? "destructive"
            : "secondary"
      return <Badge variant={variant}>{status}</Badge>
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const farm = row.original

      return (
        <AdminFarmDetailDialog farm={farm}>
          <Button size="sm" variant="outline">
            View detail
          </Button>
        </AdminFarmDetailDialog>
      )
    },
  },
]
