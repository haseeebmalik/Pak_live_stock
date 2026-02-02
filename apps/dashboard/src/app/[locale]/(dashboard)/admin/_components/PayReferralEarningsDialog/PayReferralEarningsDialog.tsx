/* eslint-disable react/jsx-sort-props, import/order, sort-imports */
"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@package/ui/button"
import { useToast } from "@package/ui/toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@package/ui/dialog"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Spinner } from "@package/ui/spinner"
import { Typography } from "@package/ui/typography"
import { PaymentMethod } from "@package/db"

import { api } from "@/lib/trpc/react"

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.EASYPAISA]: "Easypaisa",
  [PaymentMethod.JAZZCASH]: "JazzCash",
  [PaymentMethod.QR_CODE]: "QR Code",
}

const PAYMENT_METHODS = Object.entries(PAYMENT_METHOD_LABELS).map(
  ([value, label]) => ({
    value: value as PaymentMethod,
    label,
  })
)

export function PayReferralEarningsDialog() {
  const [open, setOpen] = useState(false)
  const [referrerId, setReferrerId] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | "">("")
  const [accountNumber, setAccountNumber] = useState("")
  const [accountName, setAccountName] = useState("")
  const [qrCodeUrl, setQrCodeUrl] = useState("")
  const [transactionId, setTransactionId] = useState("")
  const utils = api.useUtils()
  const { toast } = useToast()
  const { t } = useTranslation("common")

  const [shouldFetchPending, setShouldFetchPending] = useState(false)

  // Query to fetch pending earnings when referrerId is provided
  const {
    data: pendingEarningsData,
    isLoading: isLoadingPending,
    refetch: refetchPending,
  } = api.admin.referralEarnings.getPending.useQuery(
    { referrerId },
    {
      enabled: shouldFetchPending && !!referrerId.trim(),
      staleTime: 0, // Always consider data stale - forces fresh fetch
      refetchOnMount: "always", // Always refetch when component mounts
      gcTime: 0, // Don't cache the data (React Query v5 uses gcTime instead of cacheTime)
      refetchOnWindowFocus: false, // Don't refetch on window focus
    }
  )

  const payMutation = api.admin.referralEarnings.pay.useMutation({
    onSuccess: async () => {
      await utils.admin.referralEarnings.list.invalidate()
      await utils.admin.referralPayments.list.invalidate()
      toast({
        title: t("toast.paymentProcessed"),
      })
      setOpen(false)
      resetForm()
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: t("toast.errorTitle"),
        description: error.message || t("toast.failedToProcessPayment"),
      })
    },
  })

  const resetForm = () => {
    setReferrerId("")
    setPaymentMethod("")
    setAccountNumber("")
    setAccountName("")
    setQrCodeUrl("")
    setTransactionId("")
    setShouldFetchPending(false)
  }

  const handleFetchPending = () => {
    if (!referrerId.trim()) {
      toast({
        variant: "destructive",
        title: t("toast.errorTitle"),
        description: t("toast.enterReferrerId"),
      })
      return
    }
    // Enable the query if not already enabled
    if (!shouldFetchPending) {
      setShouldFetchPending(true)
    }
    // Always refetch to get fresh data, even if query is already enabled
    // Wait a moment for query to be enabled if it wasn't before
    setTimeout(
      async () => {
        try {
          await refetchPending()
        } catch (error) {
          // Error is handled by the query
        }
      },
      shouldFetchPending ? 0 : 100
    )
  }

  const handleSubmit = () => {
    if (!referrerId.trim()) {
      toast({
        variant: "destructive",
        title: t("toast.errorTitle"),
        description: t("toast.enterReferrerId"),
      })
      return
    }

    if (!paymentMethod) {
      toast({
        variant: "destructive",
        title: t("toast.errorTitle"),
        description: t("toast.selectPaymentMethod"),
      })
      return
    }

    if (!pendingEarningsData || pendingEarningsData.count === 0) {
      toast({
        variant: "destructive",
        title: t("toast.errorTitle"),
        description: t("toast.noPendingEarnings"),
      })
      return
    }

    // Validate payment method specific fields
    if (
      paymentMethod === PaymentMethod.EASYPAISA ||
      paymentMethod === PaymentMethod.JAZZCASH
    ) {
      if (!accountNumber.trim()) {
        toast({
          variant: "destructive",
          title: t("toast.errorTitle"),
          description: t("toast.enterAccountNumber"),
        })
        return
      }
      if (!accountName.trim()) {
        toast({
          variant: "destructive",
          title: t("toast.errorTitle"),
          description: t("toast.enterAccountName"),
        })
        return
      }
    }

    if (paymentMethod === PaymentMethod.QR_CODE) {
      if (!qrCodeUrl.trim()) {
        toast({
          variant: "destructive",
          title: t("toast.errorTitle"),
          description: t("toast.enterQrCodeUrl"),
        })
        return
      }
    }

    // Validate transaction ID
    if (!transactionId.trim()) {
      toast({
        variant: "destructive",
        title: t("toast.errorTitle"),
        description: t("toast.enterTransactionId"),
      })
      return
    }

    payMutation.mutate({
      referrerId: referrerId.trim(),
      amount: parseFloat(pendingEarningsData.totalAmount),
      paymentMethod: paymentMethod as PaymentMethod,
      accountNumber: accountNumber.trim() || undefined,
      accountName: accountName.trim() || undefined,
      qrCodeUrl: qrCodeUrl.trim() || undefined,
      transactionId: transactionId.trim(),
    })
  }

  const isEasypaisaOrJazzcash =
    paymentMethod === PaymentMethod.EASYPAISA ||
    paymentMethod === PaymentMethod.JAZZCASH
  const isQrCode = paymentMethod === PaymentMethod.QR_CODE

  return (
    <Dialog
      open={open}
      onOpenChange={(newOpen) => {
        setOpen(newOpen)
        if (!newOpen) {
          resetForm()
        }
      }}
    >
      <DialogTrigger asChild>
        <Button>Pay Referral Earnings</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Pay Referral Earnings</DialogTitle>
          <DialogDescription>
            Process payment for all pending referral earnings for a referrer.
            All pending earnings will be paid in one transaction and marked as
            completed. The withdrawal will be created with COMPLETED status.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-4 overflow-y-auto flex-1 min-h-0">
          {/* Referrer ID */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="referrerId">
              Referrer ID <span className="text-destructive">*</span>
            </Label>
            <div className="flex gap-2">
              <Input
                id="referrerId"
                placeholder="Enter referrer ID..."
                value={referrerId}
                onChange={(e) => setReferrerId(e.target.value)}
                disabled={payMutation.isPending}
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleFetchPending}
                disabled={!referrerId.trim() || isLoadingPending}
                isLoading={isLoadingPending}
              >
                Fetch Pending
              </Button>
            </div>
          </div>

          {/* Pending Earnings Info */}
          {isLoadingPending && (
            <div className="flex items-center gap-2">
              <Spinner className="size-4" />
              <Typography variant="muted">
                Loading pending earnings...
              </Typography>
            </div>
          )}

          {pendingEarningsData && (
            <div className="rounded-lg border p-4">
              <Typography variant="muted" className="mb-2 font-medium">
                Pending Earnings Summary
              </Typography>
              <div className="flex flex-col gap-1">
                <Typography variant="muted" className="text-sm">
                  Total Earnings: {pendingEarningsData.count}
                </Typography>
                <Typography variant="muted" className="text-sm font-medium">
                  Total Amount: PKR {pendingEarningsData.totalAmount}
                </Typography>
              </div>
            </div>
          )}

          {pendingEarningsData && pendingEarningsData.count === 0 && (
            <div className="rounded-lg border border-yellow-500 bg-yellow-50 p-4 dark:bg-yellow-950">
              <Typography variant="muted" className="text-sm">
                No pending earnings found for this referrer.
              </Typography>
            </div>
          )}

          {/* Payment Method */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="paymentMethod">
              Payment Method <span className="text-destructive">*</span>
            </Label>
            <Select
              value={paymentMethod}
              onValueChange={(value) =>
                setPaymentMethod(value as PaymentMethod)
              }
              disabled={payMutation.isPending}
            >
              <SelectTrigger id="paymentMethod">
                <SelectValue placeholder="Select payment method..." />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map((method) => (
                  <SelectItem key={method.value} value={method.value}>
                    {method.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Transaction ID - Required for all payment methods */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="transactionId">
              Transaction ID <span className="text-destructive">*</span>
            </Label>
            <Input
              id="transactionId"
              placeholder="Enter transaction ID..."
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              disabled={payMutation.isPending}
            />
          </div>

          {/* Account Number (for Easypaisa/JazzCash) */}
          {isEasypaisaOrJazzcash && (
            <>
              <div className="flex flex-col gap-2">
                <Label htmlFor="accountNumber">
                  Account Number <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="accountNumber"
                  placeholder="Enter account number..."
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  disabled={payMutation.isPending}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="accountName">
                  Account Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="accountName"
                  placeholder="Enter account holder name..."
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  disabled={payMutation.isPending}
                />
              </div>
            </>
          )}

          {/* QR Code URL (for QR Code) */}
          {isQrCode && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="qrCodeUrl">
                QR Code URL <span className="text-destructive">*</span>
              </Label>
              <Input
                id="qrCodeUrl"
                type="url"
                placeholder="Enter QR code URL..."
                value={qrCodeUrl}
                onChange={(e) => setQrCodeUrl(e.target.value)}
                disabled={payMutation.isPending}
              />
            </div>
          )}
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              setOpen(false)
              resetForm()
            }}
            disabled={payMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              payMutation.isPending ||
              !referrerId.trim() ||
              !paymentMethod ||
              !transactionId.trim() ||
              !pendingEarningsData ||
              pendingEarningsData.count === 0
            }
            isLoading={payMutation.isPending}
          >
            Process Payment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
