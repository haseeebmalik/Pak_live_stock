/* eslint-disable @typescript-eslint/no-unnecessary-condition */

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { DataTableColumnHeader } from "@package/ui/data-table"
import { useRouter } from "next/navigation"

import type { RouterOutputs } from "@package/api"
import type { ColumnDef } from "@tanstack/react-table"

import { useLocale } from "@/hooks/useLocale"
import { formatDate } from "@/lib/buyerStatusAndDateUtils"

type OrderReport =
  RouterOutputs["admin"]["orderReports"]["list"]["reports"][number]

function ViewReportButton({ reportId }: { reportId: string }) {
  const router = useRouter()
  const { locale } = useLocale()

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={() => {
        router.push(`/${locale}/admin/order-reports/${reportId}`)
      }}
    >
      View Report
    </Button>
  )
}

export const orderReportsColumns: ColumnDef<OrderReport>[] = [
  {
    accessorKey: "id",
    id: "id",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Report ID" />
    ),
  },
  {
    accessorKey: "createdAt",
    id: "Created At",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created At" />
    ),
    cell: ({ row }) => {
      const report = row.original
      return formatDate(report.createdAt)
    },
  },
  {
    accessorKey: "order.id",
    id: "Order ID",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Order ID" />
    ),
    cell: ({ row }) => {
      const report = row.original
      return report.order.id
    },
  },
  {
    accessorKey: "reportedBy.email",
    id: "Reported By",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Reported By" />
    ),
    cell: ({ row }) => {
      const report = row.original
      return report.reportedBy.email ?? "N/A"
    },
  },
  {
    accessorKey: "reportedAgainst.email",
    id: "Reported Against",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Reported Against" />
    ),
    cell: ({ row }) => {
      const report = row.original
      return report.reportedAgainst.email ?? "N/A"
    },
  },
  {
    accessorKey: "reportType",
    id: "Report Type",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Report Type" />
    ),
    cell: ({ row }) => {
      const report = row.original
      const typeMap: Record<string, string> = {
        BUYER_REPORTS_SELLER: "Buyer → Seller",
        SELLER_REPORTS_BUYER: "Seller → Buyer",
        MUTUAL_DISPUTE: "Mutual Dispute",
      }
      return typeMap[report.reportType] ?? report.reportType
    },
  },
  {
    accessorKey: "category",
    id: "Category",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Category" />
    ),
    cell: ({ row }) => {
      const report = row.original
      const categoryMap: Record<string, string> = {
        QUALITY_ISSUE: "Quality Issue",
        DELIVERY_ISSUE: "Delivery Issue",
        QUANTITY_ISSUE: "Quantity Issue",
        PRICING_DISPUTE: "Pricing Dispute",
        COMMUNICATION: "Communication",
        UNPROFESSIONAL: "Unprofessional",
        FRAUD_CONCERN: "Fraud Concern",
        POLICY_VIOLATION: "Policy Violation",
        PAYMENT_ISSUE: "Payment Issue",
        FALSE_CLAIMS: "False Claims",
        HARASSMENT: "Harassment",
        NON_DELIVERY: "Non Delivery",
        MISREPRESENTATION: "Misrepresentation",
        CONTRACT_BREACH: "Contract Breach",
        OTHER: "Other",
      }
      return categoryMap[report.category] ?? report.category
    },
  },
  {
    accessorKey: "status",
    id: "Status",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => {
      const report = row.original
      const colorMap: Record<string, string> = {
        OPEN: "bg-emerald-100 text-emerald-800",
        ACKNOWLEDGED: "bg-blue-100 text-blue-800",
        UNDER_REVIEW: "bg-amber-100 text-amber-800",
        PENDING_INFO: "bg-yellow-100 text-yellow-800",
        ESCALATED: "bg-red-100 text-red-800",
        RESOLVED: "bg-green-100 text-green-800",
        CLOSED: "bg-gray-100 text-gray-800",
        REJECTED: "bg-red-100 text-red-800",
        REOPENED: "bg-purple-100 text-purple-800",
        ON_HOLD: "bg-orange-100 text-orange-800",
      }

      const color = colorMap[report.status] ?? "bg-muted text-foreground"

      return (
        <Badge className={color} variant="outline">
          {report.status.replace(/_/g, " ")}
        </Badge>
      )
    },
  },
  {
    accessorKey: "reason",
    id: "Reason",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Reason" />
    ),
    cell: ({ row }) => {
      const report = row.original
      return (
        <div className="max-w-[300px] truncate" title={report.reason}>
          {report.reason}
        </div>
      )
    },
  },
  {
    accessorKey: "order.productType",
    id: "Product Type",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Product Type" />
    ),
    cell: ({ row }) => {
      const report = row.original
      return report.order.productType
    },
  },
  {
    accessorKey: "assignedTo.email",
    id: "Assigned To",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Assigned To" />
    ),
    cell: ({ row }) => {
      const report = row.original
      return report.assignedTo?.email ?? "Unassigned"
    },
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const report = row.original
      return <ViewReportButton reportId={report.id} />
    },
  },
]
