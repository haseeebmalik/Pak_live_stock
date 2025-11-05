"use client"

import { useId, useRef, useState } from "react"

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

import type { TurnstileStatus } from "@/hooks/useTurnstile"
import type { $Enums } from "@package/db"

import { TurnstileWidget } from "@/components/Security/Turnstile/TurnstileWidget"
import { useAuth } from "@/hooks/useAuth"
import { isOrderCancellable } from "@/lib/buyerStatusAndDateUtils"
import { api } from "@/lib/trpc/react"
import { isTurnstileEnabled } from "@/lib/turnstile.client"

type OrderStatus = $Enums.OrderStatus

type Props = {
  orderId: string
  status: OrderStatus
  expiresAt?: string
  onCancel?: (orderId: string, reason: string) => Promise<void> | void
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
  isVerifying,
  isPending,
  enabled,
  executeTurnstile,
  setTurnstileStatus,
  onToken,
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
  isVerifying: boolean
  isPending: boolean
  enabled: boolean
  executeTurnstile: React.MutableRefObject<(() => void) | undefined>
  turnstileStatus: TurnstileStatus
  setTurnstileStatus: (status: TurnstileStatus) => void
  onToken: (token: string) => Promise<void>
  onConfirm: () => void
  onClose: () => void
}) {
  let confirmButtonLabel = "Confirm Cancel"
  if (isVerifying) {
    confirmButtonLabel = "Verifying..."
  } else if (isPending || isSubmitting) {
    confirmButtonLabel = "Cancelling..."
  }

  return (
    <DialogContent className="mx-auto w-full max-w-[min(40rem,calc(100%-2rem))] bg-white">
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
        {enabled && (
          <div className="flex justify-center">
            <TurnstileWidget
              execute={executeTurnstile}
              onStatusChange={setTurnstileStatus}
              onToken={onToken}
            />
          </div>
        )}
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
          className="order-1 w-full bg-orange-600 text-white hover:bg-orange-700 sm:order-2 sm:w-auto"
          disabled={isSubmitting || isVerifying || isPending}
          variant="default"
          onClick={onConfirm}
        >
          {confirmButtonLabel}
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

  const utils = api.useUtils()
  const { isAuthenticated } = useAuth()
  const enabled = isTurnstileEnabled()
  const [turnstileStatus, setTurnstileStatus] =
    useState<TurnstileStatus>("idle")
  const [isVerifying, setIsVerifying] = useState(false)
  const executeTurnstile = useRef<() => void>()

  const cancelMutation = api.order.cancelOrder.useMutation({
    onSuccess: async () => {
      await Promise.all([
        utils.buyer.getOrderDetail.invalidate({ orderId }),
        utils.buyer.getOrderTimeline.invalidate({ orderId }),
        utils.buyer.getRecentOrders.invalidate(),
        utils.buyer.getAllOrders.invalidate(),
      ])
    },
  })

  const disabledHelp = !isCancellable
    ? "Only PENDING (independent) or SCHEDULED (contract) orders can be cancelled."
    : undefined

  const submitCancel = async (token?: string) => {
    const composedReason = reasonKey
    if (onCancel) {
      await onCancel(orderId, composedReason)
      return
    }
    await cancelMutation.mutateAsync({
      orderId,
      reason: composedReason,
      additionalContext: reasonText || undefined,
      "cf-turnstile-response": token ?? "dev-bypass",
    })
  }

  const handleConfirm = async () => {
    if (!isAuthenticated) return
    setIsSubmitting(true)
    try {
      if (enabled) {
        setIsVerifying(true)
        executeTurnstile.current?.()
      } else {
        await submitCancel()
        setOpen(false)
      }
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
                  disabled={!isCancellable || !isAuthenticated}
                  variant="destructive"
                >
                  Cancel Order
                </Button>
              </DialogTrigger>
              <CancellationDialogContent
                additionalContextId={additionalContextId}
                enabled={enabled}
                executeTurnstile={executeTurnstile}
                isPending={cancelMutation.isPending}
                isSubmitting={isSubmitting}
                isVerifying={isVerifying}
                orderId={orderId}
                reasonKey={reasonKey}
                reasonText={reasonText}
                setReasonKey={setReasonKey}
                setReasonText={setReasonText}
                setTurnstileStatus={setTurnstileStatus}
                turnstileStatus={turnstileStatus}
                onClose={() => setOpen(false)}
                onConfirm={handleConfirm}
                onToken={async (t) => {
                  try {
                    setIsVerifying(false)
                    setIsSubmitting(true)
                    await submitCancel(t)
                    setOpen(false)
                  } finally {
                    setIsSubmitting(false)
                  }
                }}
              />
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
