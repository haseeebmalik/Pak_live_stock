"use client"

import { useState } from "react"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@package/ui/dialog"
import { Label } from "@package/ui/label"
import { RadioGroup, RadioGroupItem } from "@package/ui/radio-group"
import { Textarea } from "@package/ui/textarea"
import { AlertTriangle } from "lucide-react"

import type { $Enums } from "@package/db"

type Report = {
  id: string
  reason: string
  status: $Enums.ReportStatus
  createdAt: string
  reportedById: string
}

type ReportDrawerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  orderId: string
  reports: Report[]
  onSubmitReport?: (reason: string) => void
}

export function ReportDrawer({
  open,
  onOpenChange,
  orderId,
  reports,
  onSubmitReport,
}: ReportDrawerProps) {
  const [reason, setReason] = useState("")
  const [details, setDetails] = useState("")
  const [severity, setSeverity] = useState<"low" | "medium" | "high">("low")
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const formatDate = (iso: string): string => {
    if (!iso) return "Not specified"
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      year: "numeric",
      month: "long",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso))
  }

  const handleSubmit = () => {
    if (!reason.trim()) return
    try {
      setSubmitting(true)
      onSubmitReport?.(
        severity === "high" && details
          ? `${reason.trim()} — ${details.trim()}`
          : reason.trim()
      )
      setReason("")
      setDetails("")
      setSeverity("low")
      setSubmitted(true)
    } finally {
      setSubmitting(false)
    }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Order {orderId} — Reports</DialogTitle>
        </DialogHeader>
        {!submitted ? (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                "Damaged goods",
                "Late delivery",
                "Incorrect quantity",
                "Poor communication",
                "Other",
              ].map((q) => (
                <Badge
                  key={q}
                  className="cursor-pointer"
                  variant={reason === q ? "default" : "secondary"}
                  onClick={() => setReason(q)}
                >
                  {q}
                </Badge>
              ))}
            </div>

            <div className="space-y-2">
              <Label htmlFor="severity">Severity</Label>
              <RadioGroup
                className="grid grid-cols-3 gap-3"
                id="severity"
                value={severity}
                onValueChange={(v) => setSeverity(v as typeof severity)}
              >
                {[
                  { v: "low", label: "Low" },
                  { v: "medium", label: "Medium" },
                  { v: "high", label: "High" },
                ].map((opt) => (
                  <div
                    key={opt.v}
                    className="flex items-center gap-2 rounded-md border p-2"
                  >
                    <RadioGroupItem id={`sev-${opt.v}`} value={opt.v} />
                    <Label htmlFor={`sev-${opt.v}`}>{opt.label}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Reason</Label>
              <Textarea
                id="reason"
                placeholder="Describe the issue (e.g., damaged items, delays)."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="details">Additional details (optional)</Label>
              <Textarea
                id="details"
                maxLength={500}
                placeholder="Add any context, quantities affected, or evidence."
                value={details}
                onChange={(e) => setDetails(e.target.value)}
              />
              <div className="text-right text-xs text-muted-foreground">
                {details.length}/500
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                disabled={submitting || !reason.trim()}
                onClick={handleSubmit}
              >
                {submitting ? "Submitting..." : "Submit Report"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3 rounded-md border border-green-200 bg-green-50 p-3 text-sm">
            <AlertTriangle className="mt-0.5 size-4 text-green-700" />
            <div>
              <div className="font-semibold text-green-800">
                Report submitted
              </div>
              <div className="text-green-700">
                Our team will review and get back to you.
              </div>
              <div className="mt-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSubmitted(false)}
                >
                  Submit another
                </Button>
              </div>
            </div>
          </div>
        )}
        <div className="space-y-3">
          {reports.map((r) => (
            <div key={r.id} className="rounded-md border p-3">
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
              <div className="mt-2 text-xs text-muted-foreground">
                Status: {r.status.replace(/_/g, " ")}
              </div>
            </div>
          ))}
          {reports.length === 0 && (
            <div className="text-sm text-muted-foreground">
              No reports found.
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
