/* eslint-disable react/no-unescaped-entities, react/jsx-max-depth, max-lines */
"use client"

import { useState } from "react"

import { Alert, AlertDescription } from "@package/ui/alert"
import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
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
import {
  AlertCircle,
  Clock,
  CreditCard,
  DollarSign,
  QrCode,
  Wallet,
} from "lucide-react"

interface CommissionPaymentData {
  totalPending: number // Total NOT_PAYABLE commissions (below threshold or waiting for current cycle to be paid)
  activeCycle?: {
    id: string
    payableAmount: number // Base amount (2000) - late fees calculated separately
    dueDate: string
    daysRemaining: number // Negative if overdue (days past due)
    daysOverdue: number // Number of days past due date (0 if not overdue)
    lateFee: number // Late fee amount (Rs 20 per day overdue)
    totalAmount: number // Total amount including late fees (payableAmount + lateFee)
    status: "ACTIVE" | "OVERDUE"
    ordersCount: number // Number of orders in this cycle
  } | null
  nextCycleAmount: number // Amount that will trigger next cycle after current one is paid (if < 2000)
}

interface CommissionPaymentCardProps {
  data?: CommissionPaymentData
  isLoading?: boolean
  onSubmit?: (data: {
    cycleId: string
    paymentMethod: "EASYPAISA" | "JAZZCASH" | "QR_CODE"
    accountNumber?: string
    accountName?: string
  }) => Promise<void>
}

type PaymentMethod = "EASYPAISA" | "JAZZCASH" | "QR_CODE"

function formatCurrency(amount: number): string {
  return `Rs ${amount.toLocaleString("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-PK", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function CommissionPaymentCard({
  data,
  isLoading = false,
  onSubmit,
}: CommissionPaymentCardProps): JSX.Element {
  const { toast } = useToast()
  const [selectedCycle, setSelectedCycle] = useState<string>("")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | "">("")
  const [accountNumber, setAccountNumber] = useState<string>("")
  const [accountName, setAccountName] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const activeCycle =
    data?.activeCycle?.id === selectedCycle ? data.activeCycle : null
  const showAccountFields =
    paymentMethod === "EASYPAISA" || paymentMethod === "JAZZCASH"
  const showQRInfo = paymentMethod === "QR_CODE"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedCycle) {
      toast({
        title: "Please select a payment cycle",
        description: "Choose which payment cycle you want to pay",
        variant: "destructive",
      })
      return
    }

    if (!paymentMethod) {
      toast({
        title: "Payment method required",
        description: "Please select a payment method",
        variant: "destructive",
      })
      return
    }

    if (paymentMethod !== "QR_CODE") {
      if (!accountNumber.trim()) {
        toast({
          title: "Account number required",
          description: "Please enter your account number",
          variant: "destructive",
        })
        return
      }
      if (!accountName.trim()) {
        toast({
          title: "Account name required",
          description: "Please enter the account holder name",
          variant: "destructive",
        })
        return
      }
    }

    setIsSubmitting(true)
    try {
      await onSubmit?.({
        cycleId: selectedCycle,
        paymentMethod: paymentMethod as PaymentMethod,
        accountNumber: accountNumber.trim() || undefined,
        accountName: accountName.trim() || undefined,
      })
      const paymentAmount = activeCycle?.totalAmount ?? 2000
      toast({
        title: "Payment submitted",
        description: `Your payment of ${formatCurrency(paymentAmount)} has been submitted. It will be verified shortly.`,
      })
      // Reset form
      setSelectedCycle("")
      setPaymentMethod("")
      setAccountNumber("")
      setAccountName("")
    } catch (error) {
      toast({
        title: "Payment failed",
        description: "Failed to submit payment. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center py-8">
            <div className="size-8 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden rounded-2xl border-0 shadow-xl">
      <CardHeader className="bg-gradient-to-r from-orange-500 to-orange-600 p-6">
        <div className="flex items-center space-x-3">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-white/10 p-3">
            <Wallet className="size-6 text-white" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold text-white">
              Commission Payments
            </CardTitle>
            <CardDescription className="text-orange-100">
              Pay your platform commissions
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="bg-white p-6">
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Total Pending (Not Payable Yet) */}
            <div className="rounded-lg border-2 border-blue-200 bg-blue-50 p-4">
              <div className="flex items-center space-x-2">
                <DollarSign className="size-5 text-blue-600" />
                <span className="text-sm font-semibold text-blue-900">
                  Pending
                </span>
              </div>
              <div className="mt-2 text-2xl font-bold text-blue-900">
                {formatCurrency(data?.totalPending ?? 0)}
              </div>
              <div className="mt-1 text-xs text-blue-700">
                Below Rs 2,000 threshold
              </div>
            </div>

            {/* Active Cycle (Payable) */}
            {data?.activeCycle ? (
              <div className="rounded-lg border-2 border-orange-200 bg-orange-50 p-4">
                <div className="flex items-center space-x-2">
                  <Clock className="size-5 text-orange-600" />
                  <span className="text-sm font-semibold text-orange-900">
                    Due Now
                  </span>
                </div>
                <div className="mt-2 text-2xl font-bold text-orange-900">
                  {formatCurrency(data.activeCycle.totalAmount)}
                </div>
                {data.activeCycle.lateFee > 0 && (
                  <div className="mt-1 text-xs font-semibold text-red-600">
                    +{formatCurrency(data.activeCycle.lateFee)} late fee
                  </div>
                )}
                <div className="mt-1 text-xs text-orange-700">
                  {data.activeCycle.daysRemaining > 0
                    ? `${data.activeCycle.daysRemaining} days left`
                    : `${Math.abs(data.activeCycle.daysRemaining)} days overdue`}
                </div>
              </div>
            ) : (
              <div className="rounded-lg border-2 border-gray-200 bg-gray-50 p-4">
                <div className="flex items-center space-x-2">
                  <Clock className="size-5 text-gray-600" />
                  <span className="text-sm font-semibold text-gray-900">
                    No Payment Due
                  </span>
                </div>
                <div className="mt-2 text-2xl font-bold text-gray-900">
                  Rs 0
                </div>
                <div className="mt-1 text-xs text-gray-700">All clear!</div>
              </div>
            )}

            {/* Next Cycle Amount */}
            {data && data.nextCycleAmount > 0 && (
              <div className="rounded-lg border-2 border-gray-200 bg-gray-50 p-4">
                <div className="flex items-center space-x-2">
                  <DollarSign className="size-5 text-gray-600" />
                  <span className="text-sm font-semibold text-gray-900">
                    Next Cycle
                  </span>
                </div>
                <div className="mt-2 text-2xl font-bold text-gray-900">
                  {formatCurrency(data.nextCycleAmount)}
                </div>
                <div className="mt-1 text-xs text-gray-700">
                  Need {formatCurrency(2000 - data.nextCycleAmount)} more
                </div>
              </div>
            )}
          </div>

          {/* How It Works */}
          <Alert>
            <AlertCircle className="size-4" />
            <AlertDescription>
              <strong>Simple Payment System:</strong> When your commission
              reaches Rs 2,000, a payment cycle is created. You have{" "}
              <strong>3 days</strong> to pay Rs 2,000. New orders during the
              3-day period don't add to the current cycle—they accumulate
              separately. <strong>Only one payment cycle at a time</strong>—pay
              the current cycle first, then a new one will be created if you
              have enough pending commissions.
            </AlertDescription>
          </Alert>

          {/* Late Fee Warning */}
          {data?.activeCycle && data.activeCycle.daysOverdue > 0 && (
            <Alert className="border-red-300 bg-red-50">
              <AlertCircle className="size-4 text-red-600" />
              <AlertDescription className="text-red-800">
                <strong className="text-red-900">⚠️ Late Fee Applied:</strong>{" "}
                Your payment is {data.activeCycle.daysOverdue} day(s) overdue. A
                late fee of <strong>Rs 20 per day</strong> is being added to
                your payment amount. Current late fee:{" "}
                <strong>{formatCurrency(data.activeCycle.lateFee)}</strong>.
                Total amount due:{" "}
                <strong>{formatCurrency(data.activeCycle.totalAmount)}</strong>.
              </AlertDescription>
            </Alert>
          )}

          {/* Late Fee Warning for Active (Not Yet Overdue) */}
          {data?.activeCycle &&
            data.activeCycle.status === "ACTIVE" &&
            data.activeCycle.daysRemaining <= 1 &&
            data.activeCycle.daysRemaining > 0 && (
              <Alert className="border-amber-300 bg-amber-50">
                <AlertCircle className="size-4 text-amber-600" />
                <AlertDescription className="text-amber-800">
                  <strong className="text-amber-900">⚠️ Important:</strong> If
                  payment is not made by the due date, a late fee of{" "}
                  <strong>Rs 20 per day</strong> will be added to your payment
                  amount for each day after the due date.
                </AlertDescription>
              </Alert>
            )}

          {/* Active Payment Cycle */}
          {data && data.activeCycle ? (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Current Payment Cycle
              </h3>

              <div
                className={`rounded-lg border-2 p-4 ${
                  data.activeCycle.status === "OVERDUE"
                    ? "border-red-300 bg-red-50"
                    : "border-orange-200 bg-orange-50"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-gray-900">
                        Payment Due
                      </span>
                      {data.activeCycle.status === "OVERDUE" ? (
                        <Badge className="bg-red-600 text-white">Overdue</Badge>
                      ) : (
                        <Badge className="bg-orange-600 text-white">
                          Active
                        </Badge>
                      )}
                    </div>
                    <div className="mt-2 space-y-1">
                      <div className="flex items-center space-x-2 text-sm">
                        <DollarSign className="size-4 text-gray-600" />
                        <div className="flex flex-col">
                          <span className="font-semibold text-gray-900">
                            Base Amount:{" "}
                            {formatCurrency(data.activeCycle.payableAmount)}
                          </span>
                          {data.activeCycle.lateFee > 0 && (
                            <span className="text-xs font-semibold text-red-600">
                              Late Fee: +
                              {formatCurrency(data.activeCycle.lateFee)}
                            </span>
                          )}
                          <span className="text-sm font-bold text-gray-900">
                            Total:{" "}
                            {formatCurrency(data.activeCycle.totalAmount)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 text-sm">
                        <Clock className="size-4 text-gray-600" />
                        <span className="text-gray-700">
                          Due: {formatDate(data.activeCycle.dueDate)} (
                          {data.activeCycle.daysRemaining > 0
                            ? `${data.activeCycle.daysRemaining} days left`
                            : `${Math.abs(data.activeCycle.daysRemaining)} days overdue`}
                          )
                        </span>
                      </div>
                      <div className="text-xs text-gray-600">
                        Based on {data.activeCycle.ordersCount} delivered
                        order(s)
                      </div>
                      {data.activeCycle.daysOverdue > 0 && (
                        <div className="mt-2 rounded border border-red-300 bg-red-50 p-2">
                          <p className="text-xs font-semibold text-red-900">
                            ⚠️ Late Fee: Rs 20 per day after due date
                          </p>
                          <p className="text-xs text-red-700">
                            {data.activeCycle.daysOverdue} day(s) overdue ={" "}
                            {formatCurrency(data.activeCycle.lateFee)} late fee
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  <Button
                    className="shrink-0"
                    size="sm"
                    variant={
                      selectedCycle === data.activeCycle.id
                        ? "default"
                        : "outline"
                    }
                    onClick={() => setSelectedCycle(data.activeCycle!.id)}
                  >
                    {selectedCycle === data.activeCycle.id
                      ? "Selected"
                      : "Pay Now"}
                  </Button>
                </div>
              </div>

              {/* Payment Form */}
              {selectedCycle && (
                <form
                  className="mt-6 space-y-4 rounded-lg border-2 border-gray-200 bg-gray-50 p-4"
                  onSubmit={handleSubmit}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        Pay {formatCurrency(activeCycle!.totalAmount)}
                      </h4>
                      {activeCycle!.lateFee > 0 && (
                        <p className="text-xs text-red-600">
                          Includes {formatCurrency(activeCycle!.lateFee)} late
                          fee
                        </p>
                      )}
                    </div>
                    <Badge className="bg-orange-600 text-white">
                      Cycle Selected
                    </Badge>
                  </div>

                  {/* Payment Method */}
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

                  {/* Account Details */}
                  {showAccountFields && (
                    <div className="space-y-3 rounded-lg border border-blue-200 bg-blue-50 p-3">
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
                        For QR code payments, you will receive a QR code to scan
                        through PayFast after submitting the payment.
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Submit Button */}
                  <Button
                    className="w-full"
                    disabled={isSubmitting || !paymentMethod}
                    size="lg"
                    type="submit"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="mr-2 size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Submitting...
                      </>
                    ) : (
                      `Pay ${formatCurrency(activeCycle!.totalAmount)}`
                    )}
                  </Button>
                </form>
              )}
            </div>
          ) : (
            <div className="rounded-lg border-2 border-gray-200 bg-gray-50 p-6 text-center">
              <p className="text-gray-600">
                No active payment cycle. When your commission reaches Rs 2,000,
                a payment cycle will be created automatically.
              </p>
              {data && data.nextCycleAmount > 0 && (
                <p className="mt-2 text-sm text-gray-500">
                  You have {formatCurrency(data.nextCycleAmount)} pending. Need{" "}
                  {formatCurrency(2000 - data.nextCycleAmount)} more to create a
                  payment cycle.
                </p>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
