"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { AlertTriangle } from "lucide-react"

import type { $Enums } from "@package/db"

type Report = {
  id: string
  reason: string
  status: $Enums.ReportStatus
  createdAt: string
  reportedById: string
}

type Props = {
  reports: Report[]
  formatDate: (iso?: string) => string
}

export function ReportDetails({ reports, formatDate }: Props) {
  if (reports.length === 0) return null

  // Only display OPEN and UNDER_REVIEW to users
  const visibleReports = reports.filter(
    (r) => r.status === "OPEN" || r.status === "UNDER_REVIEW"
  )
  if (visibleReports.length === 0) return null

  // Derive high-level status from visible set
  const hasOpen = visibleReports.some((r) => r.status === "OPEN")
  const hasUnderReview = visibleReports.some((r) => r.status === "UNDER_REVIEW")
  let statusTitle = "Reports"
  if (hasOpen) {
    statusTitle = "Reports — Open"
  } else if (hasUnderReview) {
    statusTitle = "Reports — Under Review"
  }

  return (
    <div id="reports">
      <Card
        className={
          hasOpen || hasUnderReview ? "border-amber-200 bg-amber-50/50" : ""
        }
      >
        <CardHeader>
          <CardTitle
            className={
              hasOpen || hasUnderReview
                ? "flex items-center text-amber-700"
                : "flex items-center"
            }
          >
            <AlertTriangle className="mr-2 size-5" />
            {statusTitle}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {visibleReports.map((r) => (
            <div key={r.id} className="rounded-md border bg-white p-3">
              <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
                <div>
                  <span className="text-muted-foreground">Reason:</span>
                  <span className="ml-2 font-semibold">{r.reason}</span>
                </div>
                <div className="sm:text-center">
                  <span className="text-muted-foreground">Reported By:</span>
                  <span className="ml-2 font-semibold">{r.reportedById}</span>
                </div>
                <div className="sm:text-right">
                  <span className="text-muted-foreground">Reported On:</span>
                  <span className="ml-2 font-semibold">
                    {formatDate(r.createdAt)}
                  </span>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-1 gap-2 text-xs text-muted-foreground sm:grid-cols-3">
                <div>
                  <span className="font-semibold text-gray-700">Status:</span>{" "}
                  {r.status.replace(/_/g, " ")}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
