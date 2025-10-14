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
  expiresAt?: string
  onCancel: (orderId: string, reason: string) => Promise<void> | void
}

// Subcomponent for cancellation unavailable alert
function CancellationUnavailableAlert({
  disabledHelp,
}: {
  disabledHelp: string
}) {
  return (
    <Alert className="mt-4 border-red-300 bg-red-50 text-red-900">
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
    <RadioGroup
      className="space-y-3"
      value={reasonKey}
      onValueChange={setReasonKey}
    >
      <div className="flex items-center gap-2">
        <RadioGroupItem id="CHANGED_MIND" value="CHANGED_MIND" />
        <Label className="text-sm sm:text-base" htmlFor="CHANGED_MIND">
          Changed my mind
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem id="WRONG_DETAILS" value="WRONG_DETAILS" />
        <Label className="text-sm sm:text-base" htmlFor="WRONG_DETAILS">
          Incorrect order details
        </Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem id="OTHER" value="OTHER" />
        <Label className="text-sm sm:text-base" htmlFor="OTHER">
          Other
        </Label>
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
    <DialogContent className="mx-auto max-w-md sm:max-w-lg">
      <DialogHeader>
        <DialogTitle className="text-lg sm:text-xl">
          Cancel order {orderId}?
        </DialogTitle>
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
      <DialogFooter className="flex-col gap-2 sm:flex-row sm:gap-3">
        <Button
          className="order-2 w-full sm:order-1 sm:w-auto"
          disabled={isSubmitting}
          variant="outline"
          onClick={onClose}
        >
          Keep Order
        </Button>
        <Button
          className="order-1 w-full sm:order-2 sm:w-auto"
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

export function OrderCancellationSection({
  orderId,
  status,
  expiresAt,
  onCancel,
}: Props) {
  const isCancellable = isOrderCancellable(status, expiresAt)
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
      <Card className="border-l-4 border-l-red-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
        <CardHeader className="border-b bg-gradient-to-r from-red-50 to-rose-50 px-4 py-3 sm:px-6 sm:py-4">
          <CardTitle className="flex items-center gap-2 text-base text-red-900 sm:text-lg">
            <ShieldAlert className="size-4 text-red-600 sm:size-5" />
            Cancellation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-4 sm:p-6">
          {!isCancellable && disabledHelp && (
            <CancellationUnavailableAlert disabledHelp={disabledHelp} />
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button
                  className="w-full sm:w-auto"
                  disabled={!isCancellable}
                  variant="destructive"
                >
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
