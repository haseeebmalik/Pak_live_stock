/* eslint-disable no-nested-ternary, react/jsx-max-depth */
"use client"

import { Button } from "@package/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@package/ui/card"
import { ArrowRight, Loader2, Wallet } from "lucide-react"
import { useRouter } from "next/navigation"

interface ReferralEarningsData {
  totalEarned: number
  availableToWithdraw: number
  withdrawn: number
  deliveredOrdersCount: number
  canWithdraw?: boolean // Whether withdraw button should be enabled (only requires minimum amount >= 1000)
}

interface ReferralEarningsProps {
  earnings?: ReferralEarningsData
  isLoading?: boolean
  transactionsHref?: string
  onWithdraw?: () => void
}

function formatCurrency(amount: number): string {
  return `Rs ${amount.toLocaleString("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`
}

function LoadingValue() {
  return <Loader2 className="size-5 animate-spin text-orange-500" />
}

export function ReferralEarnings({
  earnings,
  isLoading = false,
  transactionsHref = "/dashboard/referrals/transactions",
  onWithdraw,
}: ReferralEarningsProps): JSX.Element {
  const router = useRouter()
  const lifetime = earnings?.totalEarned ?? 0
  const currentCycle = earnings?.availableToWithdraw ?? 0
  // const withdrawn = earnings?.withdrawn ?? 0
  // const deliveredOrders = earnings?.deliveredOrdersCount ?? 0
  const canWithdraw = earnings?.canWithdraw ?? false

  const handleViewTransactions = () => {
    router.push(transactionsHref)
  }

  return (
    <Card className="rounded-2xl border border-gray-100 shadow-xl">
      <CardHeader className="border-b border-gray-100 bg-white/60">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle className="text-lg font-semibold text-gray-900">
              Referral Earnings
            </CardTitle>
            <CardDescription className="text-sm text-gray-600">
              Your lifetime referral earnings and available withdrawal amount
            </CardDescription>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={handleViewTransactions}
          >
            View Transactions
            <ArrowRight className="ml-1.5 size-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-6 p-6">
        <div className="mx-auto max-w-4xl">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-3xl border border-transparent bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-700 p-6 text-white shadow-lg">
              <p className="text-center text-sm font-medium uppercase tracking-wide text-emerald-100 lg:text-left">
                Lifetime Referral Earnings
              </p>
              <p className="mt-3 text-center text-4xl font-bold lg:text-left">
                {isLoading ? (
                  <span className="flex justify-center lg:justify-start">
                    <LoadingValue />
                  </span>
                ) : (
                  formatCurrency(lifetime)
                )}
              </p>
              <p className="mt-2 text-center text-sm text-emerald-100 lg:text-left">
                Total referral earnings you earn from all delivered orders you
                helped close.
              </p>
            </div>

            <div className="rounded-3xl border border-dashed border-gray-200 p-6">
              <div className="flex items-start justify-center lg:justify-between">
                <div className="text-center lg:text-left">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Available to Withdraw
                  </p>
                  <p className="mt-2 text-3xl font-bold text-gray-900">
                    {isLoading ? (
                      <span className="flex justify-center lg:justify-start">
                        <LoadingValue />
                      </span>
                    ) : (
                      formatCurrency(currentCycle)
                    )}
                  </p>
                </div>
                <div className="hidden rounded-2xl border border-gray-100 bg-gray-50 p-3 text-gray-600 lg:block">
                  <Wallet className="size-5" />
                </div>
              </div>
              <p className="mt-2 text-center text-sm text-gray-600 lg:text-left">
                Amount available for withdrawal. You can withdraw anytime once
                you reach the minimum amount.
              </p>
              <p className="mt-1 text-center text-xs font-medium text-orange-600 lg:text-left">
                Minimum withdrawal amount: {formatCurrency(1000)}
              </p>
              {currentCycle > 0 && (
                <div className="mt-4">
                  <Button
                    className="w-full"
                    disabled={!canWithdraw || isLoading}
                    size="lg"
                    onClick={onWithdraw}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 size-4 animate-spin" />
                        Processing...
                      </>
                    ) : canWithdraw ? (
                      `Withdraw ${formatCurrency(currentCycle)}`
                    ) : (
                      "Withdrawal Not Available"
                    )}
                  </Button>
                  {!canWithdraw && currentCycle > 0 && (
                    <p className="mt-2 text-center text-xs text-gray-500">
                      Minimum withdrawal amount is {formatCurrency(1000)}. You
                      need {formatCurrency(1000 - currentCycle)} more to
                      withdraw.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
