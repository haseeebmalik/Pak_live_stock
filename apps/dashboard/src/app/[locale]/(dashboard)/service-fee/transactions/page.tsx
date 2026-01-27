/* eslint-disable no-nested-ternary */
"use client"

import { useEffect, useState } from "react"

import { Button } from "@package/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@package/ui/card"
import { DatePickerWithRange } from "@package/ui/date-range-picker"
import { useToast } from "@package/ui/toast"
import { ArrowLeft, CreditCard, Loader2 } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

import type { DateRange } from "@package/utils"

import { useLocale } from "@/hooks/useLocale"
import { api } from "@/lib/trpc/react"

function formatCurrency(amount: number): string {
  return `Rs ${amount.toLocaleString("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`
}

function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat("en-PK", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(dateString))
}

function getStatusBadgeColor(status: string): string {
  switch (status) {
    case "COMPLETED":
      return "bg-emerald-100 text-emerald-700"
    case "PROCESSING":
      return "bg-blue-100 text-blue-700"
    case "FAILED":
      return "bg-red-100 text-red-700"
    case "OVERDUE":
      return "bg-orange-100 text-orange-700"
    case "ACTIVE":
      return "bg-gray-100 text-gray-700"
    case "CANCELLED":
      return "bg-gray-100 text-gray-700"
    default:
      return "bg-gray-100 text-gray-700"
  }
}

function formatStatus(status: string): string {
  return status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, " ")
}

export default function ServiceFeeTransactionsPage(): JSX.Element {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { locale } = useLocale()
  const { toast } = useToast()
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)
  const [cursor, setCursor] = useState<string | undefined>(undefined)
  const [allTransactions, setAllTransactions] = useState<
    Array<{
      id: string
      type: "PAYMENT"
      amount: number
      date: string
      status: string
    }>
  >([])

  // Handle payment status from callback redirect
  useEffect(() => {
    const status = searchParams.get("status")
    const warning = searchParams.get("warning")

    if (status === "success") {
      if (warning === "no_transaction_found") {
        toast({
          variant: "default",
          title: "Payment Processed",
          description:
            "Your payment was processed, but we couldn't find the transaction record. Please contact support if you don't see the payment in your transactions.",
        })
      } else {
        toast({
          variant: "success",
          title: "Payment Successful!",
          description:
            "Your service fee payment has been processed successfully.",
        })
      }
      // Clean up URL by removing query params
      router.replace(`/${locale}/service-fee/transactions`, { scroll: false })
    } else if (status === "failed") {
      toast({
        variant: "destructive",
        title: "Payment Failed",
        description:
          "Your payment could not be processed. Please try again or contact support.",
      })
      router.replace(`/${locale}/service-fee/transactions`, { scroll: false })
    } else if (status === "hash_error") {
      toast({
        variant: "destructive",
        title: "Payment Verification Failed",
        description:
          "We couldn't verify the payment. Please contact support with your transaction ID.",
      })
      router.replace(`/${locale}/service-fee/transactions`, { scroll: false })
    } else if (status === "amount_mismatch") {
      toast({
        variant: "destructive",
        title: "Payment Amount Mismatch",
        description:
          "The payment amount doesn't match our records. Please contact support.",
      })
      router.replace(`/${locale}/service-fee/transactions`, { scroll: false })
    } else if (status === "missing_cycle") {
      toast({
        variant: "destructive",
        title: "Payment Error",
        description:
          "We couldn't identify the payment cycle. Please contact support.",
      })
      router.replace(`/${locale}/service-fee/transactions`, { scroll: false })
    } else if (status === "config_error") {
      toast({
        variant: "destructive",
        title: "Configuration Error",
        description:
          "There was a system configuration error. Please contact support.",
      })
      router.replace(`/${locale}/service-fee/transactions`, { scroll: false })
    } else if (status === "invalid_cycle") {
      toast({
        variant: "destructive",
        title: "Invalid Payment Cycle",
        description:
          "The payment cycle could not be found. Please contact support.",
      })
      router.replace(`/${locale}/service-fee/transactions`, { scroll: false })
    } else if (status === "invalid_cycle_state") {
      toast({
        variant: "destructive",
        title: "Payment Cycle Error",
        description:
          "The payment cycle is not in a valid state. Please contact support.",
      })
      router.replace(`/${locale}/service-fee/transactions`, { scroll: false })
    } else if (status === "no_processing_transaction") {
      toast({
        variant: "destructive",
        title: "Transaction Error",
        description:
          "No processing transaction found for this payment. Please contact support.",
      })
      router.replace(`/${locale}/service-fee/transactions`, { scroll: false })
    } else if (status === "transaction_not_found") {
      toast({
        variant: "destructive",
        title: "Transaction Not Found",
        description:
          "The payment transaction could not be found. Please contact support.",
      })
      router.replace(`/${locale}/service-fee/transactions`, { scroll: false })
    } else if (status === "invalid_transaction_state") {
      toast({
        variant: "destructive",
        title: "Transaction State Error",
        description:
          "The transaction is not in a valid state. Please contact support.",
      })
      router.replace(`/${locale}/service-fee/transactions`, { scroll: false })
    }
  }, [searchParams, toast, router, locale])

  // Convert date range to ISO strings for API
  const startDate = dateRange?.from
    ? dateRange.from.toISOString().split("T")[0]
    : undefined
  const endDate = dateRange?.to
    ? dateRange.to.toISOString().split("T")[0]
    : undefined

  // Fetch transactions from API - using cursor-based pagination for efficiency
  const transactionsQuery = api.seller.getServiceFeeTransactions.useQuery(
    {
      limit: 15,
      startDate,
      endDate,
      cursor, // Pass cursor for pagination (undefined for first page)
    },
    {
      placeholderData: (prev) => prev,
      staleTime: 30 * 1000, // 30 seconds
      refetchOnMount: true,
      refetchOnWindowFocus: false,
    }
  )

  // Update transactions when data changes
  useEffect(() => {
    if (transactionsQuery.data?.transactions) {
      if (!cursor) {
        // First page - replace all transactions
        setAllTransactions(transactionsQuery.data.transactions)
      } else {
        // Next page - append new transactions
        setAllTransactions((prev) => [
          ...prev,
          ...transactionsQuery.data.transactions,
        ])
      }
    }
  }, [transactionsQuery.data?.transactions, cursor])

  // Reset cursor when date filter changes
  useEffect(() => {
    setCursor(undefined)
    setAllTransactions([])
  }, [startDate, endDate])

  const hasMore = transactionsQuery.data?.hasMore ?? false
  const isLoadingTransactions =
    transactionsQuery.isLoading || transactionsQuery.isFetching
  const isLoadingMore = transactionsQuery.isFetching && !!cursor // Loading more if cursor is set

  // Clear date filter handler
  const handleClearFilter = () => {
    setDateRange(undefined)
    setCursor(undefined)
    setAllTransactions([])
  }

  // Load more handler - use nextCursor from API response
  const handleLoadMore = () => {
    if (transactionsQuery.data?.nextCursor) {
      setCursor(transactionsQuery.data.nextCursor)
    }
  }

  return (
    <div className="container mx-auto space-y-6 p-6">
      <div className="flex items-center gap-4">
        <button
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          onClick={() => router.push(`/${locale}/`)}
        >
          <ArrowLeft className="size-4" />
          <span>Back</span>
        </button>
      </div>

      <Card className="rounded-2xl border border-gray-100 shadow-xl">
        <CardHeader className="border-b border-gray-100">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle className="text-2xl font-semibold text-gray-900">
                Service Fee Transactions
              </CardTitle>
              <CardDescription className="text-sm text-gray-600">
                View all your service fee payments
              </CardDescription>
            </div>
            <div className="flex items-center gap-3">
              <DatePickerWithRange date={dateRange} setDate={setDateRange} />
              {dateRange && (
                <button
                  className="text-sm text-gray-600 underline hover:text-gray-900"
                  onClick={handleClearFilter}
                >
                  Clear Filter
                </button>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {isLoadingTransactions && allTransactions.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-8 animate-spin text-orange-500" />
            </div>
          ) : allTransactions.length === 0 ? (
            <div className="py-12 text-center text-gray-500">
              <p>
                {dateRange
                  ? "No transactions found for the selected date range"
                  : "No transactions yet"}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {allTransactions.map((transaction) => {
                  return (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-blue-100">
                          <CreditCard className="size-5 text-blue-600" />
                        </div>
                        <div className="flex flex-col">
                          <p className="text-lg font-bold text-gray-900">
                            {formatCurrency(transaction.amount)}
                          </p>
                          <p className="text-xs text-gray-500">Payment</p>
                          <p className="mt-1 text-xs text-gray-600">
                            {formatDate(transaction.date)}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-block w-fit rounded-full px-2 py-0.5 text-xs font-medium ${getStatusBadgeColor(transaction.status)}`}
                      >
                        {formatStatus(transaction.status)}
                      </span>
                    </div>
                  )
                })}
              </div>
              {hasMore && (
                <div className="mt-6 flex justify-center">
                  <Button
                    className="min-w-[120px]"
                    disabled={isLoadingMore}
                    variant="outline"
                    onClick={handleLoadMore}
                  >
                    {isLoadingMore ? (
                      <>
                        <Loader2 className="mr-2 size-4 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      "Load More"
                    )}
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
