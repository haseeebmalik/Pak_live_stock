/* eslint-disable no-nested-ternary, import/order, react/jsx-max-depth, sort-imports, react/jsx-sort-props */
"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@package/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@package/ui/card"
import {
  ArrowRight,
  AlertCircle,
  Loader2,
  Wallet,
  Pencil,
  Info,
} from "lucide-react"
import { useRouter } from "next/navigation"

import { useAuth } from "@/hooks/useAuth"
import { useLocale } from "@/hooks/useLocale"

import { ReferralPaymentDetailsDialog } from "./ReferralPaymentDetailsDialog"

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
  transactionsHref,
  // onWithdraw,
}: ReferralEarningsProps): JSX.Element {
  const router = useRouter()
  const { locale } = useLocale()
  const resolvedTransactionsHref =
    transactionsHref ?? `/${locale}/referrals/transactions`
  const { t } = useTranslation("dashboard")
  const { userQuery } = useAuth()
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false)

  const lifetime = earnings?.totalEarned ?? 0
  const currentCycle = earnings?.availableToWithdraw ?? 0
  // const withdrawn = earnings?.withdrawn ?? 0
  // const deliveredOrders = earnings?.deliveredOrdersCount ?? 0
  // const canWithdraw = earnings?.canWithdraw ?? false

  // Check if payment details are missing
  const userData = userQuery.data as
    | {
        referralPaymentAccNo?: string | null
        referralPaymentAccName?: string | null
        referralPaymentBankName?: string | null
      }
    | null
    | undefined
  const isPaymentDetailsMissing =
    !userData ||
    !userData.referralPaymentAccNo ||
    !userData.referralPaymentAccName ||
    !userData.referralPaymentBankName

  const handleViewTransactions = () => {
    router.push(resolvedTransactionsHref)
  }

  return (
    <Card className="rounded-2xl border border-gray-100 shadow-xl">
      <CardHeader className="border-b border-gray-100 bg-white/60">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle className="text-lg font-semibold text-gray-900">
              {t("referral.referralEarnings")}
            </CardTitle>
            <CardDescription className="text-sm text-gray-600">
              {t("referral.referralEarningsDesc")}
            </CardDescription>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={handleViewTransactions}
          >
            {t("referral.viewTransactions")}
            <ArrowRight className="ml-1.5 size-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-6 p-6">
        {/* Payment Details Warning */}
        {isPaymentDetailsMissing && (
          <div className="mx-auto max-w-4xl">
            <div className="rounded-xl border-2 border-orange-200 bg-orange-50/50 p-4 shadow-sm">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0">
                    <div className="flex size-10 items-center justify-center rounded-full bg-orange-100">
                      <AlertCircle className="size-5 text-orange-600" />
                    </div>
                  </div>
                  <h3 className="text-sm font-semibold text-orange-900">
                    {t("referral.paymentDetailsRequired")}
                  </h3>
                </div>
                <p className="text-sm text-orange-800">
                  {t("referral.toReceivePaymentsAddDetails")}
                </p>
                <div className="pt-2">
                  <Button
                    className="w-full bg-orange-600 text-white hover:bg-orange-700 sm:w-auto"
                    onClick={() => setIsPaymentDialogOpen(true)}
                    size="sm"
                  >
                    {t("referral.addPaymentDetails")}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Payment Details Display */}
        {!isPaymentDetailsMissing && userQuery.data && (
          <div className="mx-auto max-w-4xl">
            <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50/50 px-4 py-3">
              <div className="flex items-center gap-3">
                <p className="text-xs font-medium text-gray-500">
                  {t("referral.paymentAccount")}
                </p>
                <p className="font-mono text-sm font-medium text-gray-900">
                  {(userQuery.data as { referralPaymentAccNo?: string | null })
                    .referralPaymentAccNo || "-"}
                </p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsPaymentDialogOpen(true)}
                title={t("referral.editPaymentDetails")}
              >
                <Pencil className="mr-1.5 size-3.5" />
                <span className="text-xs">{t("referral.edit")}</span>
              </Button>
            </div>
          </div>
        )}

        <div className="mx-auto max-w-4xl">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-3xl border border-transparent bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-700 p-6 text-white shadow-lg">
              <p className="text-center text-sm font-medium uppercase tracking-wide text-emerald-100 lg:text-left">
                {t("referral.lifetimeReferralEarnings")}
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
                {t("referral.totalEarningsFromDelivered")}
              </p>
            </div>

            <div className="rounded-3xl border border-dashed border-gray-200 p-6">
              <div className="flex items-start justify-center lg:justify-between">
                <div className="text-center lg:text-left">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    {t("referral.availableForPayment")}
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
              <div className="mt-2 flex items-center justify-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 lg:justify-start">
                <Info className="size-3.5 flex-shrink-0 text-blue-600" />
                <p className="text-center text-xs font-medium text-blue-700 lg:text-left">
                  {t("referral.paymentsTwiceMonthly")}
                </p>
              </div>
              <p className="mt-2 text-center text-xs text-gray-600 lg:text-left">
                {t("referral.minimumProcessing", {
                  amount: formatCurrency(1000),
                })}
              </p>
              {currentCycle > 0 && currentCycle < 1000 && (
                <p className="mt-3 text-center text-xs text-gray-500">
                  {t("referral.youNeedMore", {
                    amount: formatCurrency(1000 - currentCycle),
                    minimum: formatCurrency(1000),
                  })}
                </p>
              )}
            </div>
          </div>
        </div>
      </CardContent>

      {/* Payment Details Dialog */}
      <ReferralPaymentDetailsDialog
        onOpenChange={setIsPaymentDialogOpen}
        onSuccess={() => {
          setIsPaymentDialogOpen(false)
        }}
        open={isPaymentDialogOpen}
      />
    </Card>
  )
}
