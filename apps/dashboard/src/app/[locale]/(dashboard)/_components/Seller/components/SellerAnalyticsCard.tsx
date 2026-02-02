/* eslint-disable no-nested-ternary, import/order, sort-imports, react/jsx-sort-props */
/* eslint-disable react/jsx-max-depth*/
"use client"

import { useTranslation } from "react-i18next"
import { Card, CardContent } from "@package/ui/card"
import { Users } from "lucide-react"

import type { SellerMetrics } from "@/lib/types/seller"

// import { ContractsCard } from "./ContractsCard"
import { EarningsCard } from "./EarningsCard"
import { OrdersCard } from "./OrdersCard"
import { SellerHeader } from "./SellerHeader"

interface SellerAnalyticsCardProps {
  metrics: SellerMetrics
  loading?: boolean
  referralSummary?: {
    sellerRefs: number
    buyerRefs: number
    deliveredOrders?: number
  }
}

export function SellerAnalyticsCard({
  metrics,
  loading,
  referralSummary,
}: SellerAnalyticsCardProps): JSX.Element {
  const { t } = useTranslation("dashboard")
  const {
    sellerName,
    createdAt,
    lifetimeOrders,
    lifetimeEarnings,
    sellerRating,
    sellerReviewCount,
  } = metrics

  // Calculate referral summary values
  const referralSellerCount = referralSummary?.sellerRefs ?? 0
  const referralBuyerCount = referralSummary?.buyerRefs ?? 0
  const totalReferrals = referralSellerCount + referralBuyerCount

  return (
    <div className="w-full">
      <Card className="overflow-hidden rounded-2xl border-0 shadow-xl">
        <SellerHeader
          createdAt={createdAt}
          loading={!!loading}
          sellerName={sellerName ?? t("sellerAnalytics.seller")}
          sellerRating={sellerRating}
          sellerReviewCount={sellerReviewCount}
        />

        {/* Card body below header */}
        <CardContent className="bg-white p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Total Earnings - Modern Card */}
            <EarningsCard earnings={lifetimeEarnings} loading={!!loading} />

            {/* Total Orders - Modern Card */}
            <OrdersCard loading={!!loading} orders={lifetimeOrders} />

            {/* Total Referrals - Modern Card */}
            <div className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl sm:p-5">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-100/95 via-orange-50/90 to-orange-50/85" />
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-orange-50/60 to-orange-100/50" />

              <div className="relative z-10">
                <div className="mb-3 flex items-center space-x-2">
                  <div className="rounded-xl bg-orange-500/20 p-2 backdrop-blur-sm">
                    <Users className="size-4 text-orange-700" />
                  </div>
                  <span className="text-xs font-semibold text-orange-800 sm:text-sm">
                    {t("sellerAnalytics.totalReferrals")}
                  </span>
                </div>
                <div className="mb-1 text-lg font-bold text-gray-900 sm:text-xl lg:text-2xl">
                  {loading ? (
                    <span className="inline-block size-5 animate-spin rounded-full border-2 border-orange-500 border-t-transparent align-middle" />
                  ) : (
                    totalReferrals.toLocaleString()
                  )}
                </div>
                {!loading && (
                  <div className="text-xs font-medium text-orange-800/90">
                    {referralBuyerCount.toLocaleString()}{" "}
                    {t("sellerAnalytics.buyers")} ·{" "}
                    {referralSellerCount.toLocaleString()}{" "}
                    {t("sellerAnalytics.sellers")}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
