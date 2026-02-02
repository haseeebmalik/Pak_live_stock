/* eslint-disable react/jsx-max-depth, import/order */
"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Alert, AlertDescription } from "@package/ui/alert"
import { Button } from "@package/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@package/ui/card"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { useToast } from "@package/ui/toast"
import { AlertCircle, CreditCard, QrCode, Wallet } from "lucide-react"

interface ReferralWithdrawalProps {
  availableAmount: number
  isLoading?: boolean
  onSubmit?: (data: {
    paymentMethod: "EASYPAISA" | "JAZZCASH" | "QR_CODE"
    accountNumber?: string
    accountName?: string
  }) => Promise<void>
}

type PaymentMethod = "EASYPAISA" | "JAZZCASH" | "QR_CODE"

export function ReferralWithdrawal({
  availableAmount,
  isLoading = false,
  onSubmit,
}: ReferralWithdrawalProps): JSX.Element {
  const { t } = useTranslation("common")
  const { toast } = useToast()
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | "">("")
  const [accountNumber, setAccountNumber] = useState<string>("")
  const [accountName, setAccountName] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!paymentMethod) {
      toast({
        title: t("toast.paymentMethodRequired"),
        description: t("toast.selectPaymentMethod"),
        variant: "destructive",
      })
      return
    }

    if (availableAmount <= 0) {
      toast({
        title: t("toast.noFundsAvailable"),
        description: t("toast.noFundsDescription"),
        variant: "destructive",
      })
      return
    }

    if (paymentMethod !== "QR_CODE") {
      if (!accountNumber.trim()) {
        toast({
          title: t("toast.accountNumberRequired"),
          description: t("toast.enterYourAccountNumber"),
          variant: "destructive",
        })
        return
      }
      if (!accountName.trim()) {
        toast({
          title: t("toast.accountNameRequired"),
          description: t("toast.enterAccountHolderName"),
          variant: "destructive",
        })
        return
      }
    }

    setIsSubmitting(true)
    try {
      await onSubmit?.({
        paymentMethod: paymentMethod as PaymentMethod,
        accountNumber: accountNumber.trim() || undefined,
        accountName: accountName.trim() || undefined,
      })
      toast({
        title: t("toast.withdrawalRequested"),
        description: t("toast.withdrawalRequestedDescription", {
          amount: availableAmount.toLocaleString("en-PK"),
        }),
      })
      // Reset form
      setAccountNumber("")
      setAccountName("")
      setPaymentMethod("")
    } catch (error) {
      toast({
        title: t("toast.requestFailed"),
        description: t("toast.failedToSubmitWithdrawal"),
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const showAccountFields =
    paymentMethod === "EASYPAISA" || paymentMethod === "JAZZCASH"
  const showQRInfo = paymentMethod === "QR_CODE"

  return (
    <Card className="overflow-hidden rounded-2xl border-0 shadow-xl">
      <CardHeader className="bg-gradient-to-r from-purple-500 to-purple-600 p-6">
        <div className="flex items-center space-x-3">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-white/10 p-3">
            <CreditCard className="size-6 text-white" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold text-white">
              Request Withdrawal
            </CardTitle>
            <CardDescription className="text-purple-100">
              Withdraw your earnings through your preferred payment method
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="bg-white p-6">
        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Available Balance - Bulk Withdrawal */}
          <div className="rounded-lg border-2 border-green-200 bg-green-50 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Wallet className="size-5 text-green-600" />
                <div>
                  <span className="font-semibold text-green-900">
                    Available Balance
                  </span>
                  <p className="text-xs text-green-700">
                    All available earnings will be withdrawn
                  </p>
                </div>
              </div>
              <span className="text-xl font-bold text-green-700">
                Rs {availableAmount.toLocaleString("en-PK")}
              </span>
            </div>
          </div>

          {/* Bulk Withdrawal Info */}
          <Alert>
            <AlertCircle className="size-4" />
            <AlertDescription>
              <strong>Bulk Withdrawal:</strong> You will withdraw all available
              earnings ({availableAmount.toLocaleString("en-PK")} PKR) from
              <strong> delivered orders only</strong>. This includes earnings
              from both seller and buyer referrals. Only orders with
              ORDER_DELIVERED status generate referral earnings.
            </AlertDescription>
          </Alert>

          {/* Payment Method Selection */}
          <div className="space-y-2">
            <Label htmlFor="paymentMethod">Payment Method</Label>
            <Select
              value={paymentMethod}
              onValueChange={(value) =>
                setPaymentMethod(value as PaymentMethod)
              }
            >
              <SelectTrigger id="paymentMethod">
                <SelectValue placeholder="Select payment method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="EASYPAISA">
                  <div className="flex items-center space-x-2">
                    <CreditCard className="size-4" />
                    <span>Easypaisa</span>
                  </div>
                </SelectItem>
                <SelectItem value="JAZZCASH">
                  <div className="flex items-center space-x-2">
                    <CreditCard className="size-4" />
                    <span>Jazzcash</span>
                  </div>
                </SelectItem>
                <SelectItem value="QR_CODE">
                  <div className="flex items-center space-x-2">
                    <QrCode className="size-4" />
                    <span>QR Code (PayFast)</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Account Details (for Easypaisa/Jazzcash) */}
          {showAccountFields && (
            <div className="space-y-4 rounded-lg border-2 border-blue-200 bg-blue-50 p-4">
              <div className="space-y-2">
                <Label htmlFor="accountNumber">Account Number</Label>
                <Input
                  id="accountNumber"
                  placeholder="Enter account number"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="accountName">Account Holder Name</Label>
                <Input
                  id="accountName"
                  placeholder="Enter account holder name"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* QR Code Info */}
          {showQRInfo && (
            <Alert>
              <QrCode className="size-4" />
              <AlertDescription>
                For QR code payments, you will receive a QR code to scan through
                PayFast. The QR code will be generated after you submit the
                withdrawal request.
              </AlertDescription>
            </Alert>
          )}

          {/* Weekly Withdrawal Notice */}
          <Alert>
            <AlertCircle className="size-4" />
            <AlertDescription>
              <strong>Note:</strong> Withdrawals are processed once per week to
              minimize transaction costs. Your withdrawal request will be
              processed in the next available withdrawal window.
            </AlertDescription>
          </Alert>
        </form>
      </CardContent>

      <CardFooter className="bg-gray-50 p-6">
        <Button
          className="w-full"
          size="lg"
          type="submit"
          disabled={
            isSubmitting || isLoading || !paymentMethod || availableAmount <= 0
          }
          onClick={handleSubmit}
        >
          {isSubmitting ? (
            <>
              <div className="mr-2 size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Submitting...
            </>
          ) : (
            `Withdraw All (Rs ${availableAmount.toLocaleString("en-PK")})`
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}
