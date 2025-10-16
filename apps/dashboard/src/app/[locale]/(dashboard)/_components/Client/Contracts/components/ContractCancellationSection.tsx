"use client"

import { useId, useMemo, useState } from "react"

import { Alert } from "@package/ui/alert"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@package/ui/dialog"
import { Label } from "@package/ui/label"
import { RadioGroup, RadioGroupItem } from "@package/ui/radio-group"
import { Separator } from "@package/ui/separator"
import { Textarea } from "@package/ui/textarea"
import { AlertTriangle, ShieldAlert } from "lucide-react"

import type { $Enums } from "@package/db"

type ContractStatus = $Enums.ContractStatus

type Props = {
  contractId: string
  status: ContractStatus
  onCancel: (contractId: string, reason: string) => Promise<void> | void
}

type CancellationDialogProps = {
  contractId: string
  reasonKey: string
  setReasonKey: (value: string) => void
  reasonText: string
  setReasonText: (value: string) => void
  reasonTextareaId: string
  isSubmitting: boolean
  onConfirm: () => void
  onClose: () => void
}

type ImportantAlertProps = {
  infoText: string
}

function ImportantAlert({ infoText }: ImportantAlertProps) {
  return (
    <Alert className="border-amber-300 bg-amber-50 text-amber-900">
      <div className="flex items-start gap-2">
        <AlertTriangle className="mt-0.5 size-4" />
        <div>
          <p className="font-medium">Important</p>
          <p className="text-sm text-muted-foreground">{infoText}</p>
        </div>
      </div>
    </Alert>
  )
}

function CancellationDialogContent({
  contractId,
  reasonKey,
  setReasonKey,
  reasonText,
  setReasonText,
  reasonTextareaId,
  isSubmitting,
  onConfirm,
  onClose,
}: CancellationDialogProps) {
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Cancel contract {contractId}?</DialogTitle>
      </DialogHeader>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label className="text-sm">Reason</Label>
          <RadioGroup value={reasonKey} onValueChange={setReasonKey}>
            <div className="flex items-center gap-2">
              <RadioGroupItem id="NO_LONGER_NEEDED" value="NO_LONGER_NEEDED" />
              <Label htmlFor="NO_LONGER_NEEDED">No longer needed</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem id="PRICE_ISSUE" value="PRICE_ISSUE" />
              <Label htmlFor="PRICE_ISSUE">Pricing or terms issue</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem id="OTHER" value="OTHER" />
              <Label htmlFor="OTHER">Other</Label>
            </div>
          </RadioGroup>
        </div>
        <div className="space-y-2">
          <Label className="text-sm" htmlFor={reasonTextareaId}>
            Additional context (optional)
          </Label>
          <Textarea
            id={reasonTextareaId}
            placeholder="Add any details to help us understand."
            rows={4}
            value={reasonText}
            onChange={(e) => setReasonText(e.target.value)}
          />
        </div>
        <Separator />
        <Alert>
          <div className="text-sm text-muted-foreground">
            You can create a new contract anytime from the Contracts page.
          </div>
        </Alert>
      </div>
      <DialogFooter>
        <Button disabled={isSubmitting} variant="outline" onClick={onClose}>
          Keep Contract
        </Button>
        <Button
          disabled={isSubmitting}
          variant="destructive"
          onClick={onConfirm}
        >
          {isSubmitting ? "Cancelling..." : "Confirm Cancel"}
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}

export function ContractCancellationSection({
  contractId,
  status,
  onCancel,
}: Props) {
  const [open, setOpen] = useState(false)
  const [reasonKey, setReasonKey] = useState<string>("NO_LONGER_NEEDED")
  const [reasonText, setReasonText] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const reasonTextareaId = useId()

  const infoText = useMemo(() => {
    return "Orders within 24 hours of delivery are confirmed and must be delivered even if you cancel the contract."
  }, [])

  const showImportant =
    status === "CONTRACT_CONFIRMED" || status === "CONTRACT_ACTIVE"
  // In callers, we now pass effective status that already accounts for endDate/extensionEndDate
  const isCancellationDisabled =
    status === "CONTRACT_CANCELLED" ||
    status === "CONTRACT_EXPIRED" ||
    status === "CONTRACT_TERMINATED" ||
    status === "CONTRACT_ENDED"

  const handleConfirm = async () => {
    setIsSubmitting(true)
    try {
      const composedReason = reasonText
        ? `${reasonKey}: ${reasonText}`
        : reasonKey
      await onCancel(contractId, composedReason)
      setOpen(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-4" id="cancellation">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="size-5 text-red-600" />
            Cancellation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {showImportant && <ImportantAlert infoText={infoText} />}

          <div className="flex flex-wrap gap-3">
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button
                  aria-disabled={isCancellationDisabled}
                  disabled={isCancellationDisabled}
                  variant="destructive"
                >
                  Cancel Contract
                </Button>
              </DialogTrigger>
              <CancellationDialogContent
                contractId={contractId}
                isSubmitting={isSubmitting}
                reasonKey={reasonKey}
                reasonText={reasonText}
                reasonTextareaId={reasonTextareaId}
                setReasonKey={setReasonKey}
                setReasonText={setReasonText}
                onClose={() => setOpen(false)}
                onConfirm={handleConfirm}
              />
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
