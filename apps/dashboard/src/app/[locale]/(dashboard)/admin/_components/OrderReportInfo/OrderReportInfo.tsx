/*eslint-disable  @typescript-eslint/no-unnecessary-condition, tailwindcss/classnames-order*/
import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Typography } from "@package/ui/typography"

import type { RouterOutputs } from "@package/api"

import { formatDate } from "@/lib/buyerStatusAndDateUtils"

type OrderReportInfoProps = {
  report: RouterOutputs["admin"]["orderReports"]["getById"]
}

export function OrderReportInfo({ report }: OrderReportInfoProps) {
  const statusColorMap: Record<string, string> = {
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

  const reportTypeMap: Record<string, string> = {
    BUYER_REPORTS_SELLER: "Buyer → Seller",
    SELLER_REPORTS_BUYER: "Seller → Buyer",
    MUTUAL_DISPUTE: "Mutual Dispute",
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Report Information</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <section className="flex flex-wrap items-center gap-4">
          <section className="flex flex-col">
            <Typography className="font-bold">Status</Typography>
            <Badge
              variant="outline"
              className={
                statusColorMap[report.status] ?? "bg-muted text-foreground"
              }
            >
              {report.status.replace(/_/g, " ")}
            </Badge>
          </section>
          <section className="flex flex-col">
            <Typography className="font-bold">Category</Typography>
            <Badge variant="outline">
              {categoryMap[report.category] ?? report.category}
            </Badge>
          </section>
          <section className="flex flex-col">
            <Typography className="font-bold">Report Type</Typography>
            <Badge variant="outline">
              {reportTypeMap[report.reportType] ?? report.reportType}
            </Badge>
          </section>
        </section>

        <section className="flex flex-col gap-4 md:flex-row md:gap-32 xl:gap-52">
          <section className="flex flex-col gap-4">
            <section className="flex flex-col">
              <Typography className="font-bold">Report ID</Typography>
              <Typography>{report.id}</Typography>
            </section>
            <section className="flex flex-col">
              <Typography className="font-bold">Reason</Typography>
              <Typography className="whitespace-pre-wrap">
                {report.reason}
              </Typography>
            </section>
            {report.additionalInfo && (
              <section className="flex flex-col">
                <Typography className="font-bold">
                  Additional Information
                </Typography>
                <Typography className="whitespace-pre-wrap">
                  {report.additionalInfo}
                </Typography>
              </section>
            )}
            {report.resolutionNote && (
              <section className="flex flex-col">
                <Typography className="font-bold">Resolution Note</Typography>
                <Typography className="whitespace-pre-wrap">
                  {report.resolutionNote}
                </Typography>
              </section>
            )}
            {report.customerNote && (
              <section className="flex flex-col">
                <Typography className="font-bold">Customer Note</Typography>
                <Typography className="whitespace-pre-wrap">
                  {report.customerNote}
                </Typography>
              </section>
            )}
          </section>

          <section className="flex flex-col gap-4">
            <section className="flex flex-col">
              <Typography className="font-bold">Reported By</Typography>
              <Typography>
                {report.reportedBy.name ?? report.reportedBy.email ?? "N/A"}
              </Typography>
              <Typography className="text-sm text-muted-foreground">
                {report.reportedBy.email}
              </Typography>
              {report.reportedBy.phone && (
                <Typography className="text-sm text-muted-foreground">
                  {report.reportedBy.phone}
                </Typography>
              )}
            </section>
            <section className="flex flex-col">
              <Typography className="font-bold">Reported Against</Typography>
              <Typography>
                {report.reportedAgainst.name ??
                  report.reportedAgainst.email ??
                  "N/A"}
              </Typography>
              <Typography className="text-sm text-muted-foreground">
                {report.reportedAgainst.email}
              </Typography>
              {report.reportedAgainst.phone && (
                <Typography className="text-sm text-muted-foreground">
                  {report.reportedAgainst.phone}
                </Typography>
              )}
            </section>
            {report.assignedTo && (
              <section className="flex flex-col">
                <Typography className="font-bold">Assigned To</Typography>
                <Typography>
                  {report.assignedTo.email ?? report.assignedTo.name}
                </Typography>
              </section>
            )}
          </section>

          <section className="flex flex-col gap-4">
            <section className="flex flex-col">
              <Typography className="font-bold">Created At</Typography>
              <Typography>{formatDate(report.createdAt)}</Typography>
            </section>
            {report.statusHistory && report.statusHistory.length > 0 && (
              <section className="flex flex-col">
                <Typography className="font-bold">Status History</Typography>
                <div className="flex flex-col gap-2">
                  {report.statusHistory.map((history) => (
                    <div key={history.id} className="text-sm">
                      <Typography className="font-semibold">
                        {history.fromStatus
                          ? `${history.fromStatus} → ${history.toStatus}`
                          : history.toStatus}
                      </Typography>
                      <Typography className="text-muted-foreground">
                        {formatDate(history.createdAt)} by{" "}
                        {history.changedBy.email ?? history.changedBy.name}
                      </Typography>
                      {history.note && (
                        <Typography className="text-muted-foreground">
                          Note: {history.note}
                        </Typography>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </section>
        </section>

        <section className="flex flex-col gap-4">
          <Typography className="font-bold text-lg">
            Order Information
          </Typography>
          <section className="flex flex-col gap-4 md:flex-row md:gap-32 xl:gap-52">
            <section className="flex flex-col gap-4">
              <section className="flex flex-col">
                <Typography className="font-bold">Order ID</Typography>
                <Typography>{report.order.id}</Typography>
              </section>
              <section className="flex flex-col">
                <Typography className="font-bold">Product Type</Typography>
                <Typography>{report.order.productType}</Typography>
              </section>
              {report.order.productSubType && (
                <section className="flex flex-col">
                  <Typography className="font-bold">
                    Product Sub Type
                  </Typography>
                  <Typography>{report.order.productSubType}</Typography>
                </section>
              )}
              <section className="flex flex-col">
                <Typography className="font-bold">Quantity</Typography>
                <Typography>{report.order.quantity}</Typography>
              </section>
              <section className="flex flex-col">
                <Typography className="font-bold">Order Status</Typography>
                <Typography>{report.order.status}</Typography>
              </section>
            </section>
            <section className="flex flex-col gap-4">
              {report.order.totalAmount && (
                <section className="flex flex-col">
                  <Typography className="font-bold">Total Amount</Typography>
                  <Typography>
                    {new Intl.NumberFormat("en-PK", {
                      style: "currency",
                      currency: "PKR",
                    }).format(Number(report.order.totalAmount))}
                  </Typography>
                </section>
              )}
              <section className="flex flex-col">
                <Typography className="font-bold">Delivery Date</Typography>
                <Typography>{formatDate(report.order.deliveryDate)}</Typography>
              </section>
              <section className="flex flex-col">
                <Typography className="font-bold">Delivery Location</Typography>
                <Typography>
                  {report.order.deliveryTehsil}, {report.order.deliveryDistrict}
                  , {report.order.deliveryProvince}
                </Typography>
              </section>
              <section className="flex flex-col">
                <Typography className="font-bold">Order Created At</Typography>
                <Typography>{formatDate(report.order.createdAt)}</Typography>
              </section>
            </section>
          </section>
        </section>
      </CardContent>
    </Card>
  )
}
