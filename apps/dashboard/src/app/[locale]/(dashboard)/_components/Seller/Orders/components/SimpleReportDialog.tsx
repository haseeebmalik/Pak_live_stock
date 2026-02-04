import { useRef, useState } from "react"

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
import { useTranslation } from "react-i18next"

import type { TurnstileStatus } from "@/hooks/useTurnstile"
import type { $Enums } from "@package/db"

import { TurnstileWidget } from "@/components/Security/Turnstile/TurnstileWidget"
import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"
import {
  getSellerReportColor,
  getSellerReportIcon,
  SELLER_REPORT_REASONS,
} from "@/lib/sellerStatusAndDateUtils/sellerReportUtils"
import { api } from "@/lib/trpc/react"
import { isTurnstileEnabled } from "@/lib/turnstile.client"

type ReportData = {
  id: string
  reason: string
  status: $Enums.ReportStatus
  createdAt: string
}

type SimpleReportDialogProps = {
  isOpen: boolean
  onClose: () => void
  orderId: string
  reports: ReportData[]
  onReportsChange: (reports: ReportData[]) => void
}

// Using seller-specific report reasons from utils

export function SimpleReportDialog({
  isOpen,
  onClose,
  orderId,
  reports,
  onReportsChange,
}: SimpleReportDialogProps) {
  const { t } = useTranslation("orderDetail")
  const [reason, setReason] = useState("")
  const [description, setDescription] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [, setTurnstileStatus] = useState<TurnstileStatus>("idle")
  const executeTurnstile = useRef<() => void>()
  const enabled = isTurnstileEnabled()

  const createReportMutation = api.order.createReport.useMutation({
    onSuccess: () => {
      setIsSubmitting(false)
      setIsVerifying(false)
      // Append a minimal record to the local list for immediate UI feedback
      const newReport: ReportData = {
        id: `report-${Date.now()}`,
        reason,
        status: "OPEN",
        createdAt: new Date().toISOString(),
      }
      onReportsChange([...reports, newReport])
      setReason("")
      setDescription("")
      onClose()
    },
    onError: () => {
      setIsSubmitting(false)
      setIsVerifying(false)
    },
  })

  const mapReasonToCategory = (r: string): $Enums.ReportCategory => {
    switch (r) {
      case "PAYMENT_DELAY":
      case "PAYMENT_DISPUTE":
        return "PAYMENT_ISSUE"
      case "FALSE_QUALITY_CLAIMS":
        return "FALSE_CLAIMS"
      case "HARASSMENT":
        return "HARASSMENT"
      case "COMMUNICATION_ISSUES":
        return "COMMUNICATION"
      case "CONTRACT_VIOLATION":
        return "CONTRACT_BREACH"
      case "FRAUDULENT_BEHAVIOR":
        return "FRAUD_CONCERN"
      case "UNREASONABLE_DEMANDS":
        return "POLICY_VIOLATION"
      default:
        return "OTHER"
    }
  }

  const submitReport = async (token?: string) => {
    if (!reason || !description.trim()) return
    setIsSubmitting(true)
    try {
      await createReportMutation.mutateAsync({
        orderId,
        reportType: "SELLER_REPORTS_BUYER",
        category: mapReasonToCategory(reason),
        reason: description.trim(),
        additionalInfo: undefined,
        "cf-turnstile-response": token || "dev-bypass",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmit = () => {
    if (!reason || !description.trim()) return
    if (enabled) {
      setIsVerifying(true)
      executeTurnstile.current?.()
    } else {
      void submitReport()
    }
  }

  const handleClose = () => {
    setReason("")
    setDescription("")
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="mx-auto w-full max-w-[min(40rem,calc(100%-2rem))]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="size-5 text-red-600" />
            {t("seller.reportBuyer.title")}
          </DialogTitle>
          <DialogDescription>
            {t("seller.reportBuyer.description")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Reason Selection */}
          <div className="space-y-2">
            <Label htmlFor="reason">{t("seller.reportBuyer.issueType")}</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger>
                <SelectValue
                  placeholder={t("seller.reportBuyer.selectIssue")}
                />
              </SelectTrigger>
              <SelectContent className="z-[100]">
                {SELLER_REPORT_REASONS.map((reasonValue) => (
                  <SelectItem key={reasonValue} value={reasonValue}>
                    <div className="flex items-center gap-2">
                      <span>{getSellerReportIcon(reasonValue)}</span>
                      <span>
                        {t(
                          `seller.reportBuyer.categories.${reasonValue}` as "seller.reportBuyer.categories.PAYMENT_DELAY"
                        )}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">
              {t("seller.reportBuyer.descriptionLabel")}
            </Label>
            {reason && (
              <div className="mb-2 text-sm text-muted-foreground">
                {t(
                  `seller.reportBuyer.descriptions.${reason}` as "seller.reportBuyer.descriptions.PAYMENT_DELAY"
                )}
              </div>
            )}
            <Textarea
              id="description"
              placeholder={t("seller.reportBuyer.placeholder")}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Previous Reports */}
          {reports.length > 0 && (
            <div className="space-y-2">
              <Label>{t("seller.reportBuyer.previousReports")}</Label>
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
                          {t(
                            `seller.reportBuyer.categories.${report.reason}` as "seller.reportBuyer.categories.PAYMENT_DELAY"
                          ) || report.reason}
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
                      {t("seller.reportBuyer.status")} {report.status}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {enabled && (
            <div className="flex justify-center">
              <TurnstileWidget
                execute={executeTurnstile}
                onStatusChange={setTurnstileStatus}
                onToken={(token) => {
                  setIsVerifying(false)
                  void submitReport(token)
                }}
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            {t("seller.reportBuyer.cancel")}
          </Button>
          <Button
            className="bg-orange-600 text-white hover:bg-orange-700"
            disabled={
              !reason || !description.trim() || isSubmitting || isVerifying
            }
            onClick={handleSubmit}
          >
            {t("seller.reportBuyer.submitButton")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
