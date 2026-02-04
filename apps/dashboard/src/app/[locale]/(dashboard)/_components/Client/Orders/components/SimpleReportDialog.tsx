/* eslint-disable import/order, sort-imports */
"use client"

import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"

import { Alert, AlertDescription } from "@package/ui/alert"
import { Button } from "@package/ui/button"
import {
  Dialog,
  DialogContent,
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
import { BUYER_REPORT_CATEGORIES, CATEGORY_LABELS } from "@package/utils"
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react"

import type { TurnstileStatus } from "@/hooks/useTurnstile"
import type { $Enums } from "@package/db"

import { TurnstileWidget } from "@/components/Security/Turnstile/TurnstileWidget"
import { api } from "@/lib/trpc/react"
import { isTurnstileEnabled } from "@/lib/turnstile.client"

type SimpleReportDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  orderId: string
  onSuccess?: () => void
}

export function SimpleReportDialog({
  open,
  onOpenChange,
  orderId,
  onSuccess,
}: SimpleReportDialogProps): JSX.Element {
  const { t } = useTranslation("orderDetail")
  const [category, setCategory] = useState<$Enums.ReportCategory | "">("")
  const [additionalInfo, setAdditionalInfo] = useState("")
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [, setTurnstileStatus] = useState<TurnstileStatus>("idle")

  const enabled = isTurnstileEnabled()
  const executeTurnstile = useRef<() => void>()

  // Create report mutation
  const createReportMutation = api.order.createReport.useMutation({
    onSuccess: () => {
      setSuccess(true)
      setError(null)
      setIsSubmitting(false)
      setIsVerifying(false)
      // Reset form
      setCategory("")
      setAdditionalInfo("")
      setReason("")
      // Call success callback
      onSuccess?.()
      // Close dialog after a short delay
      setTimeout(() => {
        onOpenChange(false)
        setSuccess(false)
      }, 2000)
    },
    onError: (error) => {
      setError(error.message)
      setSuccess(false)
      setIsSubmitting(false)
      setIsVerifying(false)
    },
  })

  const submitReport = async (token?: string) => {
    if (!category || !reason.trim()) return

    setError(null)
    setIsSubmitting(true)

    try {
      await createReportMutation.mutateAsync({
        orderId,
        reportType: "BUYER_REPORTS_SELLER",
        category: category as $Enums.ReportCategory,
        reason: reason.trim(),
        additionalInfo: additionalInfo.trim() || undefined,
        "cf-turnstile-response": token || "dev-bypass",
      })
    } catch (error) {
      // Error handling is done in the mutation onError callback
    }
  }

  const handleSubmit = () => {
    if (!category || !reason.trim()) return

    if (enabled) {
      setIsVerifying(true)
      executeTurnstile.current?.()
    } else {
      void submitReport()
    }
  }

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (!open) {
      setCategory("")
      setAdditionalInfo("")
      setReason("")
      setError(null)
      setSuccess(false)
      setIsSubmitting(false)
      setIsVerifying(false)
      setTurnstileStatus("idle")
    }
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="mx-auto w-full max-w-[min(40rem,calc(100%-2rem))] bg-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {success ? (
              <>
                <CheckCircle2 className="size-5 text-green-600" />
                {t("reportDialog.successTitle")}
              </>
            ) : (
              <>
                <AlertCircle className="size-5 text-amber-600" />
                {t("reportDialog.title", { orderId })}
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        {success ? (
          <div className="space-y-4">
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle2 className="size-4 text-green-600" />
              <AlertDescription className="text-green-800">
                {t("reportDialog.successMessage")}
              </AlertDescription>
            </Alert>
            <div className="flex justify-end">
              <Button onClick={() => onOpenChange(false)}>
                {t("reportDialog.close")}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="category">
                {t("reportDialog.issueCategoryLabel")}
              </Label>
              <Select
                value={category}
                onValueChange={(v) => setCategory(v as $Enums.ReportCategory)}
              >
                <SelectTrigger className="w-full bg-white" id="category">
                  <SelectValue
                    placeholder={t("reportDialog.selectCategoryPlaceholder")}
                  />
                </SelectTrigger>
                <SelectContent className="z-[100] max-h-64">
                  {BUYER_REPORT_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {t(`reportDialog.categories.${cat}`) ||
                        CATEGORY_LABELS[cat]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">
                {t("reportDialog.issueDescriptionLabel")}
              </Label>
              <Textarea
                className="min-h-24"
                id="reason"
                maxLength={1000}
                placeholder={t("reportDialog.issueDescriptionPlaceholder")}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <div className="text-right text-xs text-muted-foreground">
                {reason.length}/1000
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="additionalInfo">
                {t("reportDialog.additionalDetailsLabel")}
              </Label>
              <Textarea
                className="min-h-20"
                id="additionalInfo"
                maxLength={1000}
                placeholder={t("reportDialog.additionalDetailsPlaceholder")}
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
              />
              <div className="text-right text-xs text-muted-foreground">
                {additionalInfo.length}/1000
              </div>
            </div>

            {enabled && (
              <div className="flex justify-center">
                <TurnstileWidget
                  execute={executeTurnstile}
                  onStatusChange={setTurnstileStatus}
                  onToken={async (token) => {
                    try {
                      setIsVerifying(false)
                      await submitReport(token)
                    } catch (error) {
                      // Error handling is done in the mutation onError callback
                    }
                  }}
                />
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button
                disabled={isSubmitting || isVerifying}
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                {t("reportDialog.cancel")}
              </Button>
              <Button
                className="bg-orange-600 text-white hover:bg-orange-700"
                disabled={
                  !category || !reason.trim() || isSubmitting || isVerifying
                }
                onClick={handleSubmit}
              >
                {(() => {
                  if (isVerifying) {
                    return (
                      <>
                        <Loader2 className="mr-2 size-4 animate-spin" />
                        {t("reportDialog.verifying")}
                      </>
                    )
                  }
                  if (isSubmitting) {
                    return (
                      <>
                        <Loader2 className="mr-2 size-4 animate-spin" />
                        {t("reportDialog.submitting")}
                      </>
                    )
                  }
                  return t("reportDialog.submitReport")
                })()}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
