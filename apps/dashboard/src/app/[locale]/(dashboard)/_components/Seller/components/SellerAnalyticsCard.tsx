/* eslint-disable no-nested-ternary */
/* eslint-disable react/jsx-max-depth*/
"use client"

import { useMemo } from "react"

import { Card, CardContent, CardTitle } from "@package/ui/card"
import { Progress } from "@package/ui/progress"
import { getLevelDisplay, REQUIREMENT_ICON_KEYS } from "@package/utils"
import { AlertTriangle, Calendar, Package, Star, Users } from "lucide-react"

import type { SellerMetrics } from "@/lib/types/seller"

// import { ContractsCard } from "./ContractsCard"
import { EarningsCard } from "./EarningsCard"
import { NextAnalysisCard } from "./NextAnalysisCard"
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
  const {
    sellerName,
    sellerLevel,
    createdAt,
    nextEvaluationDate,
    lifetimeOrders,
    lifetimeEarnings,
    // lifetimeContractsCompleted,
    progressToNextLevel,
  } = metrics

  // Calculate days left until next evaluation
  const daysLeft = useMemo(() => {
    const today = new Date()
    const evaluationDate = new Date(nextEvaluationDate)
    const diffTime = evaluationDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return Math.max(0, diffDays)
  }, [nextEvaluationDate])

  // Get seller level display info from centralized mapping
  const levelInfo = useMemo(() => {
    const meta = getLevelDisplay(sellerLevel)
    return {
      name: meta.displayName,
      color: meta.color,
      badge: meta.badge,
      accent: meta.accent,
    }
  }, [sellerLevel])

  const renderRequirementIcon = (
    key: "orders" | "activeDays" | "rating" | "reports"
  ) => {
    const id = REQUIREMENT_ICON_KEYS[key]
    if (id === "package") return <Package className="size-4 text-blue-600" />
    if (id === "calendar") return <Calendar className="size-4 text-blue-600" />
    if (id === "star") return <Star className="size-4 text-amber-600" />
    if (id === "alert") return <AlertTriangle className="size-4 text-red-600" />
    return null
  }

  // Format seller level for display (convert LEVEL_1 to "Level 1")
  const formattedSellerLevel = useMemo(() => {
    return sellerLevel
      .replace("_", " ")
      .replace(/\b\w/g, (l) => l.toUpperCase())
  }, [sellerLevel])

  // Calculate referral summary values
  const referralSellerCount = referralSummary?.sellerRefs ?? 0
  const referralBuyerCount = referralSummary?.buyerRefs ?? 0
  const totalReferrals = referralSellerCount + referralBuyerCount

  return (
    <div className="w-full">
      <Card className="overflow-hidden rounded-2xl border-0 shadow-xl">
        <SellerHeader
          badge={levelInfo.badge}
          createdAt={createdAt}
          formattedSellerLevel={formattedSellerLevel}
          levelName={sellerName ?? levelInfo.name}
          loading={!!loading}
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
                    Total Referrals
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
                    {referralBuyerCount.toLocaleString()} buyers ·{" "}
                    {referralSellerCount.toLocaleString()} sellers
                  </div>
                )}
              </div>
            </div>

            {/* Total Contracts - Modern Card */}
            {/* <ContractsCard contracts={lifetimeContractsCompleted} /> */}

            {/* Next Analysis Date - Modern Card */}
            <div className="lg:col-start-2">
              <NextAnalysisCard
                daysLeft={daysLeft}
                evaluationDate={nextEvaluationDate}
                loading={!!loading}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Requirements Section */}
      <div className="mt-6">
        <Card>
          <CardContent className="bg-gradient-to-br from-slate-50/50 to-white p-6">
            <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center space-x-3">
                <CardTitle className="text-xl font-bold text-slate-800">
                  Performance Requirements
                </CardTitle>
              </div>
              {progressToNextLevel.currentLevel !== "ACE" && (
                <div className="inline-flex w-fit items-center space-x-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 px-4 py-2 shadow-md">
                  {/* Text */}
                  <span className="text-xs font-semibold text-white">
                    Next:{" "}
                    {(progressToNextLevel.nextLevel ?? "")
                      .replace("_", " ")
                      .replace(/\b\w/g, (l) => l.toUpperCase())}
                  </span>
                </div>
              )}
            </div>

            {progressToNextLevel.currentLevel !== "ACE" ? (
              <div className="space-y-4">
                {/* Overall Progress */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <span className="text-sm font-semibold text-slate-700">
                        Overall Progress
                      </span>
                      <p className="mt-1 text-xs text-slate-500">
                        Progress since last level analysis
                      </p>
                    </div>
                    <span className="rounded-full bg-primary/10 px-2 py-1 text-sm font-bold text-primary">
                      {progressToNextLevel.overallProgress}%
                    </span>
                  </div>
                  <Progress
                    className="h-2"
                    value={progressToNextLevel.overallProgress}
                  />
                </div>

                {/* Individual Requirements */}
                <div className="grid gap-3">
                  {/* Orders Completed */}
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
                    <div className="flex items-center space-x-3">
                      <div className="rounded-lg bg-blue-100 p-2">
                        {renderRequirementIcon("orders")}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-800">
                          Orders
                        </div>
                        <div className="text-xs text-slate-500">
                          {
                            progressToNextLevel.requirements.ordersCompleted
                              .current
                          }{" "}
                          /{" "}
                          {
                            progressToNextLevel.requirements.ordersCompleted
                              .required
                          }
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Progress
                        className="h-[5px] w-20"
                        value={
                          progressToNextLevel.requirements.ordersCompleted
                            .required === 0
                            ? 0
                            : Math.min(
                                100,
                                (progressToNextLevel.requirements
                                  .ordersCompleted.current /
                                  progressToNextLevel.requirements
                                    .ordersCompleted.required) *
                                  100
                              )
                        }
                      />
                      {progressToNextLevel.requirements.ordersCompleted.met ? (
                        <div className="flex size-6 items-center justify-center rounded-full bg-emerald-500 text-white">
                          ✓
                        </div>
                      ) : (
                        <div className="flex size-6 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                          -
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Total Active Days */}
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
                    <div className="flex items-center space-x-3">
                      <div className="rounded-lg bg-blue-100 p-2">
                        {renderRequirementIcon("activeDays")}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-800">
                          Active Days
                        </div>
                        <div className="text-xs text-slate-500">
                          {
                            progressToNextLevel.requirements.totalActiveDays
                              .current
                          }{" "}
                          /{" "}
                          {
                            progressToNextLevel.requirements.totalActiveDays
                              .required
                          }{" "}
                          days
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Progress
                        className="h-[5px] w-20"
                        value={
                          progressToNextLevel.requirements.totalActiveDays
                            .required === 0
                            ? 0
                            : Math.min(
                                100,
                                (progressToNextLevel.requirements
                                  .totalActiveDays.current /
                                  progressToNextLevel.requirements
                                    .totalActiveDays.required) *
                                  100
                              )
                        }
                      />
                      {progressToNextLevel.requirements.totalActiveDays.met ? (
                        <div className="flex size-6 items-center justify-center rounded-full bg-emerald-500 text-white">
                          ✓
                        </div>
                      ) : (
                        <div className="flex size-6 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                          -
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Average Rating */}
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
                    <div className="flex items-center space-x-3">
                      <div className="rounded-lg bg-amber-100 p-2">
                        {renderRequirementIcon("rating")}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-800">
                          Average Rating
                        </div>
                        <div className="text-xs text-slate-500">
                          {progressToNextLevel.requirements.rating.current.toFixed(
                            1
                          )}{" "}
                          /{" "}
                          {progressToNextLevel.requirements.rating.required.toFixed(
                            1
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Progress
                        className="h-[5px] w-20"
                        value={
                          progressToNextLevel.requirements.rating.required === 0
                            ? 0
                            : Math.min(
                                100,
                                (progressToNextLevel.requirements.rating
                                  .current /
                                  progressToNextLevel.requirements.rating
                                    .required) *
                                  100
                              )
                        }
                      />
                      {progressToNextLevel.requirements.rating.met ? (
                        <div className="flex size-6 items-center justify-center rounded-full bg-emerald-500 text-white">
                          ✓
                        </div>
                      ) : (
                        <div className="flex size-6 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                          -
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Reports */}
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
                    <div className="flex items-center space-x-3">
                      <div className="rounded-lg bg-red-100 p-2">
                        {renderRequirementIcon("reports")}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-800">
                          Reports
                        </div>
                        <div className="text-xs text-slate-500">
                          {progressToNextLevel.requirements.reports.current} /{" "}
                          {progressToNextLevel.requirements.reports.maxAllowed}{" "}
                          max
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Progress
                        className="h-[5px] w-20"
                        value={
                          progressToNextLevel.requirements.reports
                            .maxAllowed === 0
                            ? progressToNextLevel.requirements.reports
                                .current === 0
                              ? 100
                              : 0
                            : progressToNextLevel.requirements.reports
                                  .current === 0
                              ? 100
                              : Math.max(
                                  0,
                                  100 -
                                    (progressToNextLevel.requirements.reports
                                      .current /
                                      progressToNextLevel.requirements.reports
                                        .maxAllowed) *
                                      100
                                )
                        }
                      />
                      {progressToNextLevel.requirements.reports.met ? (
                        <div className="flex size-6 items-center justify-center rounded-full bg-emerald-500 text-white">
                          ✓
                        </div>
                      ) : (
                        <div className="flex size-6 items-center justify-center rounded-full bg-red-500 text-white">
                          ✗
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center">
                <div className="mb-2 text-4xl">🏆</div>
                <h3 className="mb-2 text-lg font-semibold">
                  Maximum Level Reached!
                </h3>
                <p className="text-muted-foreground">
                  Congratulations! You&apos;ve achieved the highest seller
                  level.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
