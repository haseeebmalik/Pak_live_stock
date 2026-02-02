/* eslint-disable import/order, sort-imports */
"use client"

import { useTranslation } from "react-i18next"
import { Badge } from "@package/ui/badge"
import { Card, CardContent } from "@package/ui/card"
import { CheckCircle, Loader2, User, Users } from "lucide-react"

import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils"

import { FreeOrdersBadge } from "../Orders/components/FreeOrdersBadge"

interface BuyerAnalytics {
  userId: string
  createdAt: string
  totalOrdersCompleted: number
  completedContracts: number
  buyerName?: string | null
}

interface BuyerAnalyticsCardProps {
  metrics?: BuyerAnalytics
  isLoading?: boolean
  referralSummary?: {
    sellerRefs: number
    buyerRefs: number
    deliveredOrders?: number
  }
}

// Loading spinner component for numbers
function LoadingSpinner() {
  return <Loader2 className="size-6 animate-spin text-orange-500" />
}

// Extracted components to reduce JSX depth

function HighlightMetricCard({
  icon: Icon,
  title,
  value,
  description,
  isLoading,
}: {
  icon: React.ElementType
  title: string
  value?: React.ReactNode
  description?: React.ReactNode
  isLoading?: boolean
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl sm:p-5">
      <div className="absolute inset-0 bg-orange-50/80" />
      <div className="absolute inset-0 bg-orange-100/20" />

      <div className="relative z-10">
        <div className="mb-3 flex items-center space-x-2">
          <div className="rounded-xl bg-orange-500/10 p-2 backdrop-blur-sm">
            <Icon className="size-4 text-orange-600" />
          </div>
          <span className="text-xs font-semibold text-orange-700 sm:text-sm">
            {title}
          </span>
        </div>
        <div className="mb-1 flex items-center justify-center text-lg font-bold text-gray-900 sm:text-xl lg:text-2xl">
          {isLoading ? <LoadingSpinner /> : (value ?? 0)}
        </div>
        {description ? (
          <div className="text-center text-xs font-medium text-orange-800/90">
            {description}
          </div>
        ) : null}
      </div>
    </div>
  )
}

// Contract-related component commented out
// function CompletedContractsCard({
//   completedContracts,
//   isLoading,
// }: {
//   completedContracts?: number
//   isLoading?: boolean
// }) {
//   return (
//     <div className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl sm:p-5">
//       {/* Telenor-style background wash */}
//       <div className="absolute inset-0 bg-orange-50/80" />
//       <div className="absolute inset-0 bg-orange-100/20" />

//       <div className="relative z-10">
//         <div className="mb-3 flex items-center space-x-2">
//           <div className="rounded-xl bg-orange-500/10 p-2 backdrop-blur-sm">
//             <CheckCircle className="size-4 text-orange-600" />
//           </div>
//           <span className="text-xs font-semibold text-orange-700 sm:text-sm">
//             Contracts Completed
//           </span>
//         </div>
//         <div className="mb-1 flex items-center justify-center text-lg font-bold text-gray-900 sm:text-xl lg:text-2xl">
//           {isLoading ? <LoadingSpinner /> : completedContracts}
//         </div>
//         <div className="text-xs font-medium text-orange-800/90">
//           Successfully Fulfilled
//         </div>
//       </div>
//     </div>
//   )
// }

export function BuyerAnalyticsCard({
  metrics,
  isLoading = false,
  referralSummary,
}: BuyerAnalyticsCardProps): JSX.Element {
  const { t } = useTranslation("dashboard")
  const buyerName = metrics?.buyerName || ""
  const referralSellerCount = referralSummary?.sellerRefs ?? 0
  const referralBuyerCount = referralSummary?.buyerRefs ?? 0
  const totalReferrals = referralSellerCount + referralBuyerCount

  return (
    <div className="w-full">
      <Card className="overflow-hidden rounded-2xl border-0 shadow-xl">
        {/* Header with straight bottom (no curve) */}
        <div className="relative overflow-hidden bg-orange-600 p-6">
          {isLoading ? (
            <div className="relative z-10 flex items-center justify-center text-white">
              <Loader2 className="size-8 animate-spin text-white sm:size-10" />
            </div>
          ) : (
            <div className="relative z-10">
              {/* Mobile Layout: Centered vertically */}
              <div className="flex flex-col items-center space-y-3 text-center text-white sm:hidden">
                {/* User icon */}
                <div className="flex size-12 items-center justify-center rounded-2xl bg-white/10 p-3">
                  <User className="size-6 text-white" />
                </div>
                {/* Name, badge, and date stacked and centered */}
                <div className="flex flex-col items-center space-y-2">
                  <h2 className="text-lg font-bold tracking-tight">
                    {buyerName}
                  </h2>
                  {/* Badge below name, above date */}
                  <Badge
                    className="border-white/20 bg-white px-2 py-0.5 text-xs font-semibold text-orange-600 hover:bg-orange-50"
                    variant="outline"
                  >
                    {t("buyerAnalytics.buyer")}
                  </Badge>
                  <p className="text-xs font-medium text-orange-100">
                    {t("buyerAnalytics.since", {
                      date: formatDateConsistent(metrics?.createdAt || ""),
                    })}
                  </p>
                </div>
                {/* Free Orders Badge */}
                <div className="mt-2">
                  <FreeOrdersBadge />
                </div>
              </div>

              {/* Desktop Layout: Side by side */}
              <div className="hidden items-center justify-between text-white sm:flex">
                <div className="flex items-center space-x-3 lg:space-x-4">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-white/10 p-3 sm:size-14 lg:size-16">
                    <User className="size-6 text-white sm:size-7 lg:size-8" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold tracking-tight sm:text-2xl lg:text-3xl xl:text-4xl">
                      {buyerName}
                    </h2>
                    <p className="flex items-center text-xs font-medium text-orange-100 sm:text-sm lg:text-base">
                      {t("buyerAnalytics.since", {
                        date: formatDateConsistent(metrics?.createdAt || ""),
                      })}
                    </p>
                  </div>
                </div>
                {/* Badges on the right side */}
                <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
                  {/* Buyer badge */}
                  <Badge
                    className="border-white/20 bg-white px-2.5 py-1 text-xs font-semibold text-orange-600 hover:bg-orange-50 sm:px-3 sm:py-1.5 sm:text-sm lg:px-4 lg:py-2 lg:text-base"
                    variant="outline"
                  >
                    {t("buyerAnalytics.buyer")}
                  </Badge>
                  {/* Free Orders Badge - on the far right */}
                  <FreeOrdersBadge />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Card body below header */}
        <CardContent className="bg-white p-6">
          <div className="flex justify-center">
            <div className="grid w-full max-w-4xl grid-cols-1 gap-4 md:grid-cols-2">
              {/* Completed Orders - Modern Card */}
              <HighlightMetricCard
                description={t("buyerAnalytics.successfullyDelivered")}
                icon={CheckCircle}
                isLoading={isLoading}
                title={t("buyerAnalytics.ordersCompleted")}
                value={metrics?.totalOrdersCompleted.toLocaleString()}
              />

              {/* Referral Summary */}
              <HighlightMetricCard
                icon={Users}
                isLoading={isLoading}
                title={t("buyerAnalytics.totalReferrals")}
                value={totalReferrals.toLocaleString()}
                description={
                  isLoading ? undefined : (
                    <>
                      {referralBuyerCount.toLocaleString()}{" "}
                      {t("buyerAnalytics.buyers")} ·{" "}
                      {referralSellerCount.toLocaleString()}{" "}
                      {t("buyerAnalytics.sellers")}
                    </>
                  )
                }
              />

              {/* Completed Contracts - Modern Card - Contract-related logic commented out */}
              {/* <CompletedContractsCard
                completedContracts={metrics?.completedContracts}
                isLoading={isLoading}
              /> */}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
