"use client"

import { useId, useState } from "react"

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

import { isOrderCancellable } from "@/lib/buyerStatusAndDateUtils"

type OrderStatus = $Enums.OrderStatus

type Props = {
  orderId: string
  status: OrderStatus
  onCancel: (orderId: string, reason: string) => Promise<void> | void
}

// Subcomponent for cancellation unavailable alert
function CancellationUnavailableAlert({
  disabledHelp,
}: {
  disabledHelp: string
}) {
  return (
    <Alert className="border-red-300 bg-red-50 text-red-900">
      <div className="flex items-start gap-2">
        <AlertTriangle className="mt-0.5 size-4" />
        <div>
          <p className="font-medium">Cancellation unavailable</p>
          <p className="text-sm text-muted-foreground">{disabledHelp}</p>
        </div>
      </div>
    </Alert>
  )
}

// Subcomponent for radio group options
function CancellationReasonOptions({
  reasonKey,
  setReasonKey,
}: {
  reasonKey: string
  setReasonKey: (value: string) => void
}) {
  return (
    <RadioGroup value={reasonKey} onValueChange={setReasonKey}>
      <div className="flex items-center gap-2">
        <RadioGroupItem id="CHANGED_MIND" value="CHANGED_MIND" />
        <Label htmlFor="CHANGED_MIND">Changed my mind</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem id="WRONG_DETAILS" value="WRONG_DETAILS" />
        <Label htmlFor="WRONG_DETAILS">Incorrect order details</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem id="OTHER" value="OTHER" />
        <Label htmlFor="OTHER">Other</Label>
      </div>
    </RadioGroup>
  )
}

// Subcomponent for additional context textarea
function AdditionalContextField({
  additionalContextId,
  reasonText,
  setReasonText,
}: {
  additionalContextId: string
  reasonText: string
  setReasonText: (value: string) => void
}) {
  return (
    <div className="space-y-2">
      <Label className="text-sm" htmlFor={additionalContextId}>
        Additional context (optional)
      </Label>
      <Textarea
        id={additionalContextId}
        placeholder="Add any details to help us understand."
        rows={4}
        value={reasonText}
        onChange={(e) => setReasonText(e.target.value)}
      />
    </div>
  )
}

// Subcomponent for dialog content
function CancellationDialogContent({
  orderId,
  reasonKey,
  setReasonKey,
  additionalContextId,
  reasonText,
  setReasonText,
  isSubmitting,
  onConfirm,
  onClose,
}: {
  orderId: string
  reasonKey: string
  setReasonKey: (value: string) => void
  additionalContextId: string
  reasonText: string
  setReasonText: (value: string) => void
  isSubmitting: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Cancel order {orderId}?</DialogTitle>
      </DialogHeader>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label className="text-sm">Reason</Label>
          <CancellationReasonOptions
            reasonKey={reasonKey}
            setReasonKey={setReasonKey}
          />
        </div>
        <AdditionalContextField
          additionalContextId={additionalContextId}
          reasonText={reasonText}
          setReasonText={setReasonText}
        />
        <Separator />
        <Alert>
          <div className="text-sm text-muted-foreground">
            You can reopen a new order anytime from the New Order page.
          </div>
        </Alert>
      </div>
      <DialogFooter>
        <Button disabled={isSubmitting} variant="outline" onClick={onClose}>
          Keep Order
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

export function OrderCancellationSection({ orderId, status, onCancel }: Props) {
  const isCancellable = isOrderCancellable(status)
  const [open, setOpen] = useState(false)
  const [reasonKey, setReasonKey] = useState<string>("CHANGED_MIND")
  const [reasonText, setReasonText] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const additionalContextId = useId()

  const disabledHelp = !isCancellable
    ? "Only PENDING (independent) or SCHEDULED (contract) orders can be cancelled."
    : undefined

  const handleConfirm = async () => {
    setIsSubmitting(true)
    try {
      const composedReason = reasonText
        ? `${reasonKey}: ${reasonText}`
        : reasonKey
      await onCancel(orderId, composedReason)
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
          {!isCancellable && disabledHelp && (
            <CancellationUnavailableAlert disabledHelp={disabledHelp} />
          )}

          <div className="flex flex-wrap gap-3">
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button disabled={!isCancellable} variant="destructive">
                  Cancel Order
                </Button>
              </DialogTrigger>
              <CancellationDialogContent
                additionalContextId={additionalContextId}
                isSubmitting={isSubmitting}
                orderId={orderId}
                reasonKey={reasonKey}
                reasonText={reasonText}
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
