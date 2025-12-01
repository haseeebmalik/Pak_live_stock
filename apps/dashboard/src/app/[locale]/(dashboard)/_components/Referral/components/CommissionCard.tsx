/* eslint-disable no-nested-ternary */
"use client"

import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@package/ui/card"
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Sparkles,
} from "lucide-react"
import Link from "next/link"

interface CommissionData {
  totalPending: number // Total NOT_PAYABLE service fees (below threshold or waiting for current cycle to be paid)
  activeCycle?: {
    id: string
    payableAmount: number // Base amount
    dueDate: string
    daysRemaining: number // Negative if overdue
    daysOverdue: number
    lateFee: number
    totalAmount: number
    status: "ACTIVE" | "OVERDUE"
    ordersCount: number
  } | null
  nextCycleAmount: number // Amount that will trigger next cycle after current one is paid
  totalPaid: number // Total service fee paid to platform
}

interface CommissionCardProps {
  data?: CommissionData
  isLoading?: boolean
  transactionsHref?: string
  onPayNow?: () => void
}

function formatCurrency(amount: number): string {
  return `Rs ${amount.toLocaleString("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`
}

function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat("en-PK", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(dateString))
}

export function CommissionCard({
  data,
  isLoading = false,
  transactionsHref = "/dashboard/referrals/transactions",
  onPayNow,
}: CommissionCardProps): JSX.Element {
  const totalPending = data?.totalPending ?? 0
  const activeCycle = data?.activeCycle

  // Calculate total service fee (pending + active cycle if exists)
  const totalServiceFee = activeCycle ? activeCycle.totalAmount : totalPending
  const isRequiredPayment = activeCycle !== null && activeCycle !== undefined
  const isOptionalPayment = !isRequiredPayment && totalPending > 0
  const isOverdue = activeCycle?.status === "OVERDUE"

  return (
    <Card className="rounded-2xl border border-gray-100 shadow-xl">
      <CardHeader className="border-b border-gray-100 bg-white/60">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle className="text-lg font-semibold text-gray-900">
              Service Fee
            </CardTitle>
            <CardDescription className="text-sm text-gray-600">
              Service fee is payable within 3 days after order delivery
            </CardDescription>
          </div>
          <Button asChild size="sm" variant="secondary">
            <Link href={transactionsHref}>
              View Transactions
              <ArrowRight className="ml-1.5 size-4" />
            </Link>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-6 p-6">
        {/* Main Amount Display */}
        <div
          className={`relative overflow-hidden rounded-3xl p-6 text-white shadow-lg ${
            isOverdue
              ? "bg-gradient-to-br from-red-500 via-red-600 to-red-700"
              : isRequiredPayment
                ? "bg-gradient-to-br from-orange-500 via-orange-600 to-amber-600"
                : totalPending > 0
                  ? "bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-600"
                  : "bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600"
          }`}
        >
          <div className="absolute inset-0 bg-black/5" />
          <div className="relative">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold uppercase tracking-wider text-white/90">
                Total Service Fee
              </p>
              {isRequiredPayment && (
                <Badge className="border-white/30 bg-white/20 text-white backdrop-blur-sm">
                  Payment Required
                </Badge>
              )}
              {isOptionalPayment && (
                <Badge className="border-white/30 bg-white/20 text-white backdrop-blur-sm">
                  Optional Payment
                </Badge>
              )}
            </div>
            <div className="mb-3 text-4xl font-bold">
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="size-6 animate-spin text-white" />
                </div>
              ) : (
                formatCurrency(totalServiceFee)
              )}
            </div>

            {activeCycle ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-white/90">
                  <Clock className="size-4" />
                  <span className="text-sm font-medium">
                    {activeCycle.daysRemaining > 0
                      ? `${activeCycle.daysRemaining} days remaining`
                      : `${Math.abs(activeCycle.daysRemaining)} days overdue`}
                  </span>
                </div>
                {activeCycle.lateFee > 0 && (
                  <div className="flex items-center gap-2 text-red-100">
                    <AlertCircle className="size-4" />
                    <span className="text-sm font-semibold">
                      Late fee: {formatCurrency(activeCycle.lateFee)}
                    </span>
                  </div>
                )}
                <p className="mt-2 text-xs text-white/80">
                  Due: {formatDate(activeCycle.dueDate)} •{" "}
                  {activeCycle.ordersCount} order(s)
                </p>
              </div>
            ) : totalPending > 0 ? (
              <div className="flex items-center gap-2 text-white/90">
                <CheckCircle2 className="size-4" />
                <span className="text-sm">
                  You have {formatCurrency(totalPending)} in unpaid service
                  fees. Your next delivered order will start a payment cycle
                  with a 3-day deadline for payment.
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-white/90">
                <CheckCircle2 className="size-4" />
                <span className="text-sm">
                  All clear! No service fees pending.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Payment Button */}
        {(isRequiredPayment || isOptionalPayment) && onPayNow && (
          <Button
            disabled={isLoading}
            size="lg"
            className={`w-full text-base font-semibold shadow-lg ${
              isOverdue
                ? "bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800"
                : isRequiredPayment
                  ? "bg-gradient-to-r from-orange-600 to-amber-600 text-white hover:from-orange-700 hover:to-amber-700"
                  : "bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700"
            }`}
            onClick={onPayNow}
          >
            <CreditCard className="mr-2 size-5" />
            {isRequiredPayment ? "Pay Now (Required)" : "Pay Now (Optional)"}
          </Button>
        )}

        {/* Feature Highlight */}
        <div className="rounded-2xl border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50 p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="shrink-0 rounded-xl bg-orange-500 p-2">
              <Sparkles className="size-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm leading-relaxed text-gray-700">
                <strong className="text-orange-700">Service Fee Policy:</strong>{" "}
                Every service fee cycle started after order delivery must be
                paid within 3 days. After the due date, a late fee of Rs 20 per
                day is applied until payment is completed.
              </p>
            </div>
          </div>
        </div>

        {/* Payment Status Info */}
        {isRequiredPayment && (
          <div
            className={`rounded-xl p-4 ${
              isOverdue
                ? "border-2 border-red-200 bg-red-50"
                : "border-2 border-amber-200 bg-amber-50"
            }`}
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className={`mt-0.5 size-5 ${
                  isOverdue ? "text-red-600" : "text-amber-600"
                }`}
              />
              <div className="flex-1">
                <p
                  className={`text-sm font-semibold ${
                    isOverdue ? "text-red-900" : "text-amber-900"
                  }`}
                >
                  {isOverdue ? "Payment Overdue" : "Payment Required"}
                </p>
                <p
                  className={`mt-1 text-xs ${
                    isOverdue ? "text-red-700" : "text-amber-700"
                  }`}
                >
                  {isOverdue
                    ? `Your payment is ${activeCycle.daysOverdue} day(s) overdue. A late fee of Rs 20 per day is being applied. Please pay as soon as possible.`
                    : `Payment is required within 3 days. After the due date, a late fee of Rs 20 per day will be added.`}
                </p>
              </div>
            </div>
          </div>
        )}

        {isOptionalPayment && (
          <div className="rounded-xl border-2 border-blue-200 bg-blue-50 p-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 size-5 text-blue-600" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-blue-900">
                  Optional Payment Available
                </p>
                <p className="mt-1 text-xs text-blue-700">
                  You can pay your service fee now to keep your balance low.
                  When a new cycle starts after order delivery, any unpaid
                  amount will be included and must be paid within 3 days to
                  avoid late fees.
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
