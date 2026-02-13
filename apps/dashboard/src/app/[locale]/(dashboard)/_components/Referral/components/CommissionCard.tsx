/* eslint-disable no-nested-ternary, sort-imports, react/jsx-sort-props, import/order, @typescript-eslint/no-unnecessary-condition */

/* eslint-disable no-nested-ternary, @typescript-eslint/no-unnecessary-condition, react/no-unescaped-entities */
"use client"

import { useTranslation } from "react-i18next"
import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { useToast } from "@package/ui/toast"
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
  Copy,
  Loader2,
  Package,
  Sparkles,
} from "lucide-react"
import Link from "next/link"

import { useLocale } from "@/hooks/useLocale"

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
    status: "ACTIVE" | "OVERDUE" | "PROCESSING"
    ordersCount: number
    sellerFee: number // Seller service fee portion
    buyerFee: number // Buyer service fee portion
    orderIds?: string[]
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

/**
 * Formats an ID to show first 6 and last 6 characters with stars in between
 * This helps avoid UI issues with long IDs while still showing enough info for identification
 * Example: "clx1234567890abcdef" -> "clx123************cdef"
 */
function formatId(id: string | null | undefined): string {
  if (!id || typeof id !== "string") {
    return ""
  }

  // If ID is 12 characters or less, return as-is (no need to mask)
  if (id.length <= 12) {
    return id
  }

  // Get first 6 and last 6 characters
  const first6 = id.substring(0, 6)
  const last6 = id.substring(id.length - 6)

  // Calculate how many stars to use (minimum 4 stars for readability)
  const middleLength = id.length - 12
  const stars = "*".repeat(Math.max(4, middleLength))

  return `${first6}${stars}${last6}`
}

function OrderIdChip({
  orderId,
  locale,
  onCopy,
  formatId: formatIdFn,
  tViewOrder,
  tCopyOrderId,
}: {
  orderId: string
  locale: string
  onCopy: () => void
  formatId: (id: string) => string
  tViewOrder: string
  tCopyOrderId: string
}): JSX.Element {
  const orderHref = `/${locale}/seller/orders/${orderId}`
  return (
    <span className="inline-flex items-center gap-0.5 rounded-lg border border-white/20 bg-white/15 px-2 py-1 text-[11px] font-mono text-white/95 backdrop-blur-sm">
      <span className="max-w-[80px] truncate sm:max-w-[100px]">
        {formatIdFn(orderId)}
      </span>
      <Link
        href={orderHref}
        className="rounded p-0.5 text-white/90 transition hover:bg-white/20 hover:text-white"
        title={tViewOrder}
        aria-label={tViewOrder}
      >
        <ArrowRight className="size-3" />
      </Link>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault()
          onCopy()
        }}
        className="rounded p-0.5 text-white/80 transition hover:bg-white/20 hover:text-white"
        title={tCopyOrderId}
        aria-label={tCopyOrderId}
      >
        <Copy className="size-3" />
      </button>
    </span>
  )
}

export function CommissionCard({
  data,
  isLoading = false,
  transactionsHref,
  onPayNow,
}: CommissionCardProps): JSX.Element {
  const { t } = useTranslation("dashboard")
  const { locale } = useLocale()
  const { toast } = useToast()
  const resolvedTransactionsHref =
    transactionsHref ?? `/${locale}/service-fee/transactions`
  const totalPending = data?.totalPending ?? 0
  const activeCycle = data?.activeCycle

  // Calculate total service fee (pending + active cycle if exists)
  const totalServiceFee = activeCycle ? activeCycle.totalAmount : totalPending
  const isRequiredPayment = activeCycle !== null && activeCycle !== undefined
  const isOverdue = activeCycle?.status === "OVERDUE"
  const isProcessing = activeCycle?.status === "PROCESSING"

  // Get seller fee breakdown from API data
  const feeBreakdown = activeCycle
    ? {
        sellerFee: activeCycle.sellerFee,
        buyerFee: activeCycle.buyerFee,
        lateFee: activeCycle.lateFee,
        totalAmount: activeCycle.totalAmount,
      }
    : null

  return (
    <Card className="rounded-2xl border border-gray-100 shadow-xl">
      <CardHeader className="border-b border-gray-100 bg-white/60">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle className="text-lg font-semibold text-gray-900">
              {t("commission.serviceFee")}
            </CardTitle>
            <CardDescription className="text-sm text-gray-600">
              {t("commission.serviceFeeDescription")}
            </CardDescription>
          </div>
          <Button asChild size="sm" variant="secondary">
            <Link href={resolvedTransactionsHref}>
              {t("commission.viewTransactions")}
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
              : isRequiredPayment && activeCycle?.daysOverdue === 0
                ? "bg-orange-600"
                : isRequiredPayment
                  ? "bg-gradient-to-br from-orange-500 via-orange-600 to-amber-600"
                  : totalPending > 0
                    ? "bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-600"
                    : "bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600"
          }`}
        >
          <div className="absolute inset-0 bg-black/5" />
          <div className="relative mx-auto max-w-2xl text-center lg:text-left">
            <div className="mb-2 flex flex-col gap-2">
              <div className="flex items-center justify-center lg:justify-between">
                <p className="text-sm font-semibold uppercase tracking-wider text-white/90">
                  {t("commission.totalServiceFee")}
                </p>
              </div>
              {isRequiredPayment && (
                <Badge className="mx-auto w-fit border-white/30 bg-white/20 text-white backdrop-blur-sm lg:mx-0">
                  {t("commission.paymentRequired")}
                </Badge>
              )}
            </div>
            <div className="mb-3 text-4xl font-bold">
              {isLoading ? (
                <div className="flex items-center justify-center gap-2 lg:justify-start">
                  <Loader2 className="size-6 animate-spin text-white" />
                </div>
              ) : (
                formatCurrency(totalServiceFee)
              )}
            </div>

            {/* Seller Fee Breakdown */}
            {feeBreakdown && activeCycle && (
              <div className="mb-3 rounded-xl bg-white/10 p-3 backdrop-blur-sm">
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center justify-between text-white/90">
                    <span>
                      {t("commission.sellerFee")} ({activeCycle.ordersCount}{" "}
                      {activeCycle.ordersCount === 1
                        ? t("commission.order")
                        : t("commission.orders")}
                      ):
                    </span>
                    <span className="font-semibold">
                      {formatCurrency(feeBreakdown.sellerFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-white/90">
                    <span>
                      {t("commission.buyerFee")} ({activeCycle.ordersCount}{" "}
                      {activeCycle.ordersCount === 1
                        ? t("commission.order")
                        : t("commission.orders")}
                      ):
                    </span>
                    <span className="font-semibold">
                      {formatCurrency(feeBreakdown.buyerFee)}
                    </span>
                  </div>
                  {feeBreakdown.lateFee > 0 && (
                    <div className="flex items-center justify-between border-t border-white/20 pt-1.5 text-red-100">
                      <span>{t("commission.lateFee")}</span>
                      <span className="font-semibold">
                        {formatCurrency(feeBreakdown.lateFee)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeCycle ? (
              <div className="space-y-2">
                <div className="flex items-center justify-center gap-2 text-white/90 lg:justify-start">
                  <Clock className="size-4" />
                  <span className="text-sm font-medium">
                    {activeCycle.daysRemaining > 0
                      ? t("commission.daysRemaining", {
                          count: activeCycle.daysRemaining,
                        })
                      : t("commission.daysOverdue", {
                          count: Math.abs(activeCycle.daysRemaining),
                        })}
                  </span>
                </div>
                {activeCycle.lateFee > 0 && (
                  <div className="flex items-center justify-center gap-2 text-red-100 lg:justify-start">
                    <AlertCircle className="size-4" />
                    <span className="text-sm font-semibold">
                      {t("commission.lateFee")}{" "}
                      {formatCurrency(activeCycle.lateFee)}
                    </span>
                  </div>
                )}
                <p className="mt-2 text-center text-xs text-white/80 lg:text-left">
                  {t("commission.due")} {formatDate(activeCycle.dueDate)} •{" "}
                  {activeCycle.ordersCount === 1
                    ? `1 ${t("commission.order")}`
                    : `${activeCycle.ordersCount} ${t("commission.orders")}`}
                </p>
                <p className="mt-1 text-center text-xs text-white/70 lg:text-left">
                  {t("commission.cycleId")} {formatId(activeCycle.id)}
                </p>
                {activeCycle.orderIds && activeCycle.orderIds.length > 0 && (
                  <div className="mt-3 rounded-xl bg-white/10 p-3 backdrop-blur-sm">
                    <p className="mb-2 flex items-center gap-1.5 text-left text-xs font-medium text-white/90">
                      <Package className="size-3.5 shrink-0" />
                      {t("commission.ordersInCycle")}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {activeCycle.orderIds.map((orderId) => (
                        <OrderIdChip
                          key={orderId}
                          orderId={orderId}
                          locale={locale}
                          onCopy={() => {
                            void navigator.clipboard
                              .writeText(orderId)
                              .then(() => {
                                toast({
                                  variant: "default",
                                  description: "Copied",
                                })
                              })
                          }}
                          formatId={formatId}
                          tViewOrder={t("commission.viewOrder")}
                          tCopyOrderId={t("commission.copyOrderId")}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : totalPending > 0 ? (
              <div className="flex items-center justify-center gap-2 text-white/90 lg:justify-start">
                <CheckCircle2 className="size-4" />
                <span className="text-sm">
                  {t("commission.unpaidServiceFees", {
                    amount: formatCurrency(totalPending),
                  })}
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 text-white/90 lg:justify-start">
                <CheckCircle2 className="size-4" />
                <span className="text-sm">{t("commission.allClear")}</span>
              </div>
            )}
          </div>
        </div>

        {/* Payment Button */}
        {isRequiredPayment && onPayNow && (
          <div className="mx-auto max-w-2xl">
            <Button
              disabled={isLoading}
              size="lg"
              className={`w-full text-base font-semibold shadow-lg ${
                isProcessing
                  ? "bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800"
                  : isOverdue
                    ? "bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800"
                    : "bg-gradient-to-r from-orange-600 to-amber-600 text-white hover:from-orange-700 hover:to-amber-700"
              }`}
              onClick={onPayNow}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 size-5 animate-spin" />
                  {t("commission.processing")}
                </>
              ) : isProcessing ? (
                <>
                  <CreditCard className="mr-2 size-5" />
                  Continue Payment
                </>
              ) : (
                <>
                  <CreditCard className="mr-2 size-5" />
                  {t("commission.payNow")}
                </>
              )}
            </Button>
            {isProcessing && (
              <p className="mt-2 text-center text-xs text-white/70">
                Click "Continue Payment" to return to the payment page and
                complete your transaction.
              </p>
            )}
          </div>
        )}

        {/* Feature Highlight */}
        <div className="rounded-2xl border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50 p-4 shadow-sm">
          <div className="mx-auto flex max-w-2xl items-start gap-3">
            <div className="shrink-0 rounded-xl bg-orange-500 p-2">
              <Sparkles className="size-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm leading-relaxed text-gray-700">
                <strong className="text-orange-700">
                  {t("commission.serviceFeePolicy")}
                </strong>{" "}
                {t("commission.serviceFeePolicyDesc")}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
