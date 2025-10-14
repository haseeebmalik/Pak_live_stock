"use client"

import { useMemo } from "react"

import { Card, CardContent, CardTitle } from "@package/ui/card"
import { Progress } from "@package/ui/progress"
import { formatCurrencyCompact } from "@package/utils"
import { Clock, DollarSign, Package, Star } from "lucide-react"

import type { SellerMetrics } from "@/lib/mock/sellerData"

import { ContractsCard } from "./ContractsCard"
import { EarningsCard } from "./EarningsCard"
import { NextAnalysisCard } from "./NextAnalysisCard"
import { OrdersCard } from "./OrdersCard"
import { SellerHeader } from "./SellerHeader"

interface SellerAnalyticsCardProps {
  metrics: SellerMetrics
}

export function SellerAnalyticsCard({
  metrics,
}: SellerAnalyticsCardProps): JSX.Element {
  const {
    sellerLevel,
    createdAt,
    nextEvaluationDate,
    lifetimeOrders,
    lifetimeEarnings,
    lifetimeContractsCompleted,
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

  // Get seller level display info with beautiful gradients
  const levelInfo = useMemo(() => {
    const levelConfig = {
      NEW_SELLER: {
        name: "New Seller",
        color: "bg-gradient-to-br from-slate-600 via-slate-700 to-slate-800",
        badge: "🆕",
        accent: "from-slate-500/20 to-slate-600/30",
      },
      LEVEL_1: {
        name: "Level 1 Seller",
        color: "bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700",
        badge: "⭐",
        accent: "from-blue-400/20 to-indigo-500/30",
      },
      LEVEL_2: {
        name: "Level 2 Seller",
        color: "bg-gradient-to-br from-purple-500 via-purple-600 to-violet-700",
        badge: "⭐⭐",
        accent: "from-purple-400/20 to-violet-500/30",
      },
      TOP_RATED: {
        name: "Top Rated Seller",
        color: "bg-gradient-to-br from-amber-500 via-orange-500 to-red-500",
        badge: "👑",
        accent: "from-amber-400/20 to-red-400/30",
      },
      ACE: {
        name: "Ace Seller",
        color: "bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600",
        badge: "💎",
        accent: "from-emerald-400/20 to-cyan-500/30",
      },
    }
    return levelConfig[sellerLevel]
  }, [sellerLevel])

  // Format seller level for display (convert LEVEL_1 to "Level 1")
  const formattedSellerLevel = useMemo(() => {
    return sellerLevel
      .replace("_", " ")
      .replace(/\b\w/g, (l) => l.toUpperCase())
  }, [sellerLevel])

  return (
    <div className="w-full">
      <Card className="overflow-hidden rounded-2xl border-0 shadow-xl">
        <SellerHeader
          badge={levelInfo.badge}
          createdAt={createdAt}
          formattedSellerLevel={formattedSellerLevel}
          levelName={levelInfo.name}
        />

        {/* Card body below header */}
        <CardContent className="bg-white p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Total Earnings - Modern Card */}
            <EarningsCard earnings={lifetimeEarnings} />

            {/* Total Orders - Modern Card */}
            <OrdersCard orders={lifetimeOrders} />

            {/* Total Contracts - Modern Card */}
            <ContractsCard contracts={lifetimeContractsCompleted} />

            {/* Next Analysis Date - Modern Card */}
            <NextAnalysisCard
              daysLeft={daysLeft}
              evaluationDate={nextEvaluationDate}
            />
          </div>
        </CardContent>
      </Card>

      {/* Performance Requirements Section */}
      <div className="mt-6">
        <Card>
          <CardContent className="bg-gradient-to-br from-slate-50/50 to-white p-6">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <CardTitle className="text-xl font-bold text-slate-800">
                  Performance Requirements
                </CardTitle>
              </div>
              {progressToNextLevel.nextLevel && (
                <div className="inline-flex items-center space-x-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 px-4 py-2 shadow-md">
                  {/* Star icon */}
                  <Star className="size-3.5 fill-white text-white" />

                  {/* Text */}
                  <span className="text-xs font-semibold text-white">
                    Next:{" "}
                    {progressToNextLevel.nextLevel
                      .replace("_", " ")
                      .replace(/\b\w/g, (l) => l.toUpperCase())}
                  </span>
                </div>
              )}
            </div>

            {progressToNextLevel.nextLevel ? (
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
                    className="h-4"
                    value={progressToNextLevel.overallProgress}
                  />
                </div>

                {/* Individual Requirements */}
                <div className="grid gap-3">
                  {/* Orders Completed */}
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
                    <div className="flex items-center space-x-3">
                      <div className="rounded-lg bg-blue-100 p-2">
                        <Package className="size-4 text-blue-600" />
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
                        className="h-2 w-20"
                        value={Math.min(
                          100,
                          (progressToNextLevel.requirements.ordersCompleted
                            .current /
                            progressToNextLevel.requirements.ordersCompleted
                              .required) *
                            100
                        )}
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

                  {/* Total Earnings */}
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
                    <div className="flex items-center space-x-3">
                      <div className="rounded-lg bg-emerald-100 p-2">
                        <DollarSign className="size-4 text-emerald-600" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-800">
                          Total Earnings
                        </div>
                        <div className="text-xs text-slate-500">
                          {formatCurrencyCompact(
                            progressToNextLevel.requirements.earnings.current
                          )}{" "}
                          /{" "}
                          {formatCurrencyCompact(
                            progressToNextLevel.requirements.earnings.required
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Progress
                        className="h-2 w-20"
                        value={Math.min(
                          100,
                          (parseFloat(
                            progressToNextLevel.requirements.earnings.current.replace(
                              /[^\d]/g,
                              ""
                            )
                          ) /
                            parseFloat(
                              progressToNextLevel.requirements.earnings.required.replace(
                                /[^\d]/g,
                                ""
                              )
                            )) *
                            100
                        )}
                      />
                      {progressToNextLevel.requirements.earnings.met ? (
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
                        <Star className="size-4 text-amber-600" />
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
                        className="h-2 w-20"
                        value={Math.min(
                          100,
                          (progressToNextLevel.requirements.rating.current /
                            progressToNextLevel.requirements.rating.required) *
                            100
                        )}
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

                  {/* On-Time Delivery */}
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
                    <div className="flex items-center space-x-3">
                      <div className="rounded-lg bg-purple-100 p-2">
                        <Clock className="size-4 text-purple-600" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-800">
                          On-Time Delivery
                        </div>
                        <div className="text-xs text-slate-500">
                          {progressToNextLevel.requirements.onTimeDelivery.current.toFixed(
                            1
                          )}
                          % /{" "}
                          {progressToNextLevel.requirements.onTimeDelivery.required.toFixed(
                            1
                          )}
                          %
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Progress
                        className="h-2 w-20"
                        value={Math.min(
                          100,
                          (progressToNextLevel.requirements.onTimeDelivery
                            .current /
                            progressToNextLevel.requirements.onTimeDelivery
                              .required) *
                            100
                        )}
                      />
                      {progressToNextLevel.requirements.onTimeDelivery.met ? (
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
                        <div className="flex size-4 items-center justify-center rounded-full bg-red-500">
                          <span className="text-xs font-bold text-white">
                            !
                          </span>
                        </div>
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
                        className="h-2 w-20"
                        value={
                          progressToNextLevel.requirements.reports.current === 0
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
