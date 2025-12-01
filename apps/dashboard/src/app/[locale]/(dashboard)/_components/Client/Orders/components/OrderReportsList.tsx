"use client"

import { useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@package/ui/collapsible"
import { formatDistanceToNow } from "date-fns"
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  XCircle,
} from "lucide-react"

import type { $Enums } from "@package/db"

type OrderReportsListProps = {
  reports: Array<{
    id: string
    orderId: string
    reportType: $Enums.ReportType
    category: $Enums.ReportCategory
    reason: string
    additionalInfo?: string
    status: $Enums.ReportStatus
    createdAt: string
    reportedBy: {
      id: string
      name: string | null
      email: string | null
    }
    reportedAgainst: {
      id: string
      name: string | null
      email: string | null
    }
    latestStatusUpdate: {
      status: $Enums.ReportStatus
      note: string | null
      updatedAt: string
    } | null
  }>
  isLoading?: boolean
}

// Category labels mapping
const CATEGORY_LABELS: Record<$Enums.ReportCategory, string> = {
  QUALITY_ISSUE: "Quality issue",
  DELIVERY_ISSUE: "Delivery issue",
  QUANTITY_ISSUE: "Quantity issue",
  PRICING_DISPUTE: "Pricing dispute",
  COMMUNICATION: "Communication",
  UNPROFESSIONAL: "Unprofessional conduct",
  FRAUD_CONCERN: "Fraud concern",
  POLICY_VIOLATION: "Policy violation",
  PAYMENT_ISSUE: "Payment issue",
  FALSE_CLAIMS: "False claims",
  HARASSMENT: "Harassment",
  NON_DELIVERY: "Non-delivery",
  MISREPRESENTATION: "Misrepresentation",
  CONTRACT_BREACH: "Contract breach",
  OTHER: "Other",
}

// Status labels and colors
const STATUS_CONFIG: Record<
  $Enums.ReportStatus,
  { label: string; color: string; icon: React.ReactNode }
> = {
  OPEN: {
    label: "Open",
    color: "bg-blue-100 text-blue-800",
    icon: <AlertCircle className="size-3" />,
  },
  ACKNOWLEDGED: {
    label: "Acknowledged",
    color: "bg-yellow-100 text-yellow-800",
    icon: <Clock className="size-3" />,
  },
  UNDER_REVIEW: {
    label: "Under Review",
    color: "bg-orange-100 text-orange-800",
    icon: <Clock className="size-3" />,
  },
  PENDING_INFO: {
    label: "Pending Info",
    color: "bg-amber-100 text-amber-800",
    icon: <Clock className="size-3" />,
  },
  ESCALATED: {
    label: "Escalated",
    color: "bg-red-100 text-red-800",
    icon: <AlertCircle className="size-3" />,
  },
  RESOLVED: {
    label: "Resolved",
    color: "bg-green-100 text-green-800",
    icon: <CheckCircle2 className="size-3" />,
  },
  CLOSED: {
    label: "Closed",
    color: "bg-gray-100 text-gray-800",
    icon: <XCircle className="size-3" />,
  },
  REJECTED: {
    label: "Rejected",
    color: "bg-red-100 text-red-800",
    icon: <XCircle className="size-3" />,
  },
  REOPENED: {
    label: "Reopened",
    color: "bg-blue-100 text-blue-800",
    icon: <AlertCircle className="size-3" />,
  },
  ON_HOLD: {
    label: "On Hold",
    color: "bg-yellow-100 text-yellow-800",
    icon: <Clock className="size-3" />,
  },
}

export function OrderReportsList({
  reports,
  isLoading,
}: OrderReportsListProps) {
  const [expandedReports, setExpandedReports] = useState<Set<string>>(new Set())

  const toggleReport = (reportId: string) => {
    const newExpanded = new Set(expandedReports)
    if (newExpanded.has(reportId)) {
      newExpanded.delete(reportId)
    } else {
      newExpanded.add(reportId)
    }
    setExpandedReports(newExpanded)
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="size-5" />
            Reports
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <div className="mx-auto mb-2 size-6 animate-spin rounded-full border-b-2 border-gray-900" />
              <p className="text-sm text-muted-foreground">
                Loading reports...
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (reports.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="size-5" />
            Reports
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="py-8 text-center">
            <AlertCircle className="mx-auto mb-2 size-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              No reports submitted for this order
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="size-5" />
          Reports ({reports.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {reports.map((report) => {
            const isExpanded = expandedReports.has(report.id)
            const statusConfig = STATUS_CONFIG[report.status]

            return (
              <Collapsible key={report.id}>
                <CollapsibleTrigger asChild>
                  <Button
                    className="h-auto w-full justify-between p-4"
                    variant="ghost"
                    onClick={() => toggleReport(report.id)}
                  >
                    <div className="flex items-center gap-3 text-left">
                      <div className="flex items-center gap-2">
                        {statusConfig.icon}
                        <Badge className={statusConfig.color}>
                          {statusConfig.label}
                        </Badge>
                      </div>
                      <div className="flex flex-col items-start">
                        <span className="font-medium">
                          {CATEGORY_LABELS[report.category]}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(report.createdAt), {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="size-4" />
                    ) : (
                      <ChevronDown className="size-4" />
                    )}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="px-4 pb-4">
                  <div className="space-y-3 border-t pt-3">
                    <div>
                      <h4 className="mb-1 text-sm font-medium text-muted-foreground">
                        Issue Description
                      </h4>
                      <p className="text-sm">{report.reason}</p>
                    </div>

                    {report.additionalInfo && (
                      <div>
                        <h4 className="mb-1 text-sm font-medium text-muted-foreground">
                          Additional Details
                        </h4>
                        <p className="text-sm">{report.additionalInfo}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="font-medium text-muted-foreground">
                          Reported by:
                        </span>
                        <p>
                          {report.reportedBy.name ||
                            report.reportedBy.email ||
                            "Unknown"}
                        </p>
                      </div>
                      <div>
                        <span className="font-medium text-muted-foreground">
                          Reported against:
                        </span>
                        <p>
                          {report.reportedAgainst.name ||
                            report.reportedAgainst.email ||
                            "Unknown"}
                        </p>
                      </div>
                    </div>

                    {report.latestStatusUpdate && (
                      <div className="rounded-lg bg-muted/50 p-3">
                        <h4 className="mb-1 text-sm font-medium text-muted-foreground">
                          Latest Update
                        </h4>
                        <div className="mb-1 flex items-center gap-2">
                          <Badge
                            className={
                              STATUS_CONFIG[report.latestStatusUpdate.status]
                                .color
                            }
                          >
                            {
                              STATUS_CONFIG[report.latestStatusUpdate.status]
                                .label
                            }
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(
                              new Date(report.latestStatusUpdate.updatedAt),
                              { addSuffix: true }
                            )}
                          </span>
                        </div>
                        {report.latestStatusUpdate.note && (
                          <p className="text-sm">
                            {report.latestStatusUpdate.note}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
