/* eslint-disable no-nested-ternary, import/order, sort-imports */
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
import { ArrowLeft, Loader2, TrendingUp } from "lucide-react"
import { useRouter } from "next/navigation"

import type { DateRange } from "@package/utils"

import { useAuthorization } from "@/hooks/useAuthorization"
import { useLocale } from "@/hooks/useLocale"
import { api } from "@/lib/trpc/react"
import { useTranslation } from "react-i18next"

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

export default function TransactionsPage(): JSX.Element {
  const { t } = useTranslation("dashboard")
  const router = useRouter()
  const { locale } = useLocale()
  const { role } = useAuthorization()
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)
  const [cursor, setCursor] = useState<string | undefined>(undefined)
  const [allTransactions, setAllTransactions] = useState<
    Array<{
      id: string
      type: "PAYMENT"
      amount: number
      date: string
    }>
  >([])

  // Convert date range to ISO strings for API
  const startDate = dateRange?.from
    ? dateRange.from.toISOString().split("T")[0]
    : undefined
  const endDate = dateRange?.to
    ? dateRange.to.toISOString().split("T")[0]
    : undefined

  // Determine which API to use based on user role
  const isSeller = role === "SELLER" || role === "ADMIN"

  // Fetch transactions from API - use seller API for sellers, buyer API for buyers
  // Using cursor-based pagination for efficiency
  const buyerQuery = api.buyer.getReferralTransactions.useQuery(
    {
      limit: 15,
      startDate,
      endDate,
      cursor, // Pass cursor for pagination (undefined for first page)
    },
    {
      enabled: !isSeller, // Only fetch if not seller
      staleTime: 0, // Always consider data stale - forces refetch when params change
      refetchOnMount: true,
      refetchOnWindowFocus: false,
      // Only use placeholder data if cursor hasn't changed (pagination)
      placeholderData: cursor ? (prev) => prev : undefined,
    }
  )

  const sellerQuery = api.seller.getReferralTransactions.useQuery(
    {
      limit: 15,
      startDate,
      endDate,
      cursor, // Pass cursor for pagination (undefined for first page)
    },
    {
      enabled: isSeller, // Only fetch if seller
      staleTime: 0, // Always consider data stale - forces refetch when params change
      refetchOnMount: true,
      refetchOnWindowFocus: false,
      // Only use placeholder data if cursor hasn't changed (pagination)
      placeholderData: cursor ? (prev) => prev : undefined,
    }
  )

  // Use the appropriate query based on role
  const transactionsData = isSeller ? sellerQuery.data : buyerQuery.data
  const isLoading = isSeller ? sellerQuery.isLoading : buyerQuery.isLoading
  const isFetching = isSeller ? sellerQuery.isFetching : buyerQuery.isFetching

  // Reset cursor and clear transactions when date filter changes
  useEffect(() => {
    setCursor(undefined)
    setAllTransactions([])
  }, [startDate, endDate])

  // Update transactions when data changes
  useEffect(() => {
    // Only update if we have actual transaction data
    if (transactionsData?.transactions) {
      if (!cursor) {
        // First page - replace all transactions
        setAllTransactions(transactionsData.transactions)
      } else {
        // Next page - append new transactions
        setAllTransactions((prev) => [
          ...prev,
          ...transactionsData.transactions,
        ])
      }
    }
    // Note: We don't clear transactions here when data is empty
    // because the date filter useEffect handles clearing when filters change
  }, [transactionsData?.transactions, cursor])

  const hasMore = transactionsData?.hasMore ?? false
  const isLoadingTransactions = isLoading || isFetching
  const isLoadingMore = isFetching && !!cursor // Loading more if cursor is set

  // Clear date filter handler
  const handleClearFilter = () => {
    setDateRange(undefined)
    // cursor and allTransactions will be reset by the useEffect when startDate/endDate change
  }

  // Load more handler - use nextCursor from API response
  const handleLoadMore = () => {
    if (transactionsData?.nextCursor) {
      setCursor(transactionsData.nextCursor)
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
          <span>{t("referralTransactions.back")}</span>
        </button>
      </div>

      <Card className="rounded-2xl border border-gray-100 shadow-xl">
        <CardHeader className="border-b border-gray-100">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle className="text-2xl font-semibold text-gray-900">
                {t("referralTransactions.title")}
              </CardTitle>
              <CardDescription className="text-sm text-gray-600">
                {t("referralTransactions.description")}
              </CardDescription>
            </div>
            <div className="flex items-center gap-3">
              <DatePickerWithRange date={dateRange} setDate={setDateRange} />
              {dateRange && (
                <button
                  className="text-sm text-gray-600 underline hover:text-gray-900"
                  onClick={handleClearFilter}
                >
                  {t("referralTransactions.clearFilter")}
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
                  ? t("referralTransactions.noTransactionsDateRange")
                  : t("referralTransactions.noTransactionsYet")}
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
                        <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-100">
                          <TrendingUp className="size-5 text-emerald-600" />
                        </div>
                        <div className="flex flex-col">
                          <p className="text-lg font-bold text-emerald-600">
                            +{formatCurrency(transaction.amount)}
                          </p>
                          <p className="text-xs text-gray-500">
                            {t("referralTransactions.deposit")}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600">
                        {formatDate(transaction.date)}
                      </p>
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
                        {t("referralTransactions.loading")}
                      </>
                    ) : (
                      t("referralTransactions.loadMore")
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
