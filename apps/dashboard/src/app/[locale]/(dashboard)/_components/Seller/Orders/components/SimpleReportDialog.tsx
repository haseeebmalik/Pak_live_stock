import { useState } from "react"

import { Button } from "@package/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@package/ui/dialog"
import { Label } from "@package/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Textarea } from "@package/ui/textarea"
import { AlertTriangle } from "lucide-react"

import type { $Enums } from "@package/db"

import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"
import {
  getSellerReportColor,
  getSellerReportIcon,
  SELLER_REPORT_REASON_DESCRIPTIONS,
  SELLER_REPORT_REASON_LABELS,
  SELLER_REPORT_REASONS,
} from "@/lib/sellerStatusAndDateUtils/sellerReportUtils"

type ReportData = {
  id: string
  reason: string
  status: $Enums.ReportStatus
  createdAt: string
}

type SimpleReportDialogProps = {
  isOpen: boolean
  onClose: () => void
  onSubmit: (reason: string, description: string) => void
  reports: ReportData[]
  onReportsChange: (reports: ReportData[]) => void
}

// Using seller-specific report reasons from utils

export function SimpleReportDialog({
  isOpen,
  onClose,
  onSubmit,
  reports,
  onReportsChange,
}: SimpleReportDialogProps) {
  const [reason, setReason] = useState("")
  const [description, setDescription] = useState("")

  const handleSubmit = () => {
    if (reason && description.trim()) {
      const newReport: ReportData = {
        id: `report-${Date.now()}`,
        reason,
        status: "OPEN",
        createdAt: new Date().toISOString(),
      }

      onSubmit(reason, description)
      onReportsChange([...reports, newReport])

      // Reset form
      setReason("")
      setDescription("")
      onClose()
    }
  }

  const handleClose = () => {
    setReason("")
    setDescription("")
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="size-5 text-red-600" />
            Report Buyer Issue
          </DialogTitle>
          <DialogDescription>
            Report any issues you&apos;re experiencing with this buyer to help
            us maintain platform quality.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Reason Selection */}
          <div className="space-y-2">
            <Label htmlFor="reason">Issue Type</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger>
                <SelectValue placeholder="Select the type of issue" />
              </SelectTrigger>
              <SelectContent>
                {SELLER_REPORT_REASONS.map((reasonValue) => (
                  <SelectItem key={reasonValue} value={reasonValue}>
                    <div className="flex items-center gap-2">
                      <span>{getSellerReportIcon(reasonValue)}</span>
                      <span>{SELLER_REPORT_REASON_LABELS[reasonValue]}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            {reason && (
              <div className="mb-2 text-sm text-muted-foreground">
                {SELLER_REPORT_REASON_DESCRIPTIONS[reason]}
              </div>
            )}
            <Textarea
              id="description"
              placeholder="Please provide specific details about the issue..."
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Previous Reports */}
          {reports.length > 0 && (
            <div className="space-y-2">
              <Label>Previous Reports</Label>
              <div className="space-y-2">
                {reports.map((report) => (
                  <div
                    key={report.id}
                    className={`rounded-lg border p-3 text-sm ${getSellerReportColor(report.reason)}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span>{getSellerReportIcon(report.reason)}</span>
                        <span className="font-medium">
                          {SELLER_REPORT_REASON_LABELS[report.reason] ||
                            report.reason}
                        </span>
                      </div>
                      <span className="text-muted-foreground">
                        {(() => {
                          try {
                            return formatDateConsistent(report.createdAt)
                          } catch (error) {
                            // eslint-disable-next-line no-console -- temporary error handling, remove before merge
                            console.warn("Error formatting report date:", error)
                            return "Invalid Date"
                          }
                        })()}
                      </span>
                    </div>
                    <div className="mt-1 text-muted-foreground">
                      Status: {report.status}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            className="bg-red-600 hover:bg-red-700"
            disabled={!reason || !description.trim()}
            onClick={handleSubmit}
          >
            Report Buyer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
