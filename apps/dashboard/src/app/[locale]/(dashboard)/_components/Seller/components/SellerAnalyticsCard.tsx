"use client"

import { useMemo } from "react"

import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardTitle } from "@package/ui/card"
import { Progress } from "@package/ui/progress"
import {
  Calendar,
  Clock,
  DollarSign,
  Package,
  Star,
  Target,
} from "lucide-react"

import type { SellerMetrics } from "@/lib/mock/sellerData"

import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"

interface SellerAnalyticsCardProps {
  metrics: SellerMetrics
}

// Extracted components to reduce JSX depth
function EarningsCard({ earnings }: { earnings: string }) {
  return (
    <div className="rounded-lg border border-white/20 bg-gradient-to-br from-emerald-500/30 via-green-500/25 to-teal-600/30 p-3 shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-105 hover:shadow-xl sm:p-4">
      <div className="mb-2 flex items-center space-x-2">
        <div className="rounded-lg bg-emerald-400/20 p-1.5 backdrop-blur-sm">
          <DollarSign className="size-4 text-emerald-100" />
        </div>
        <span className="text-xs font-semibold text-emerald-50 sm:text-sm">
          Total Earnings
        </span>
      </div>
      <div className="mb-1 text-lg font-bold text-white sm:text-xl lg:text-2xl">
        {earnings}
      </div>
      <div className="text-xs font-medium text-emerald-100/80">Lifetime</div>
    </div>
  )
}

function OrdersCard({ orders }: { orders: number }) {
  return (
    <div className="rounded-lg border border-white/20 bg-gradient-to-br from-blue-500/30 via-cyan-500/25 to-indigo-600/30 p-3 shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-105 hover:shadow-xl sm:p-4">
      <div className="mb-2 flex items-center space-x-2">
        <div className="rounded-lg bg-blue-400/20 p-1.5 backdrop-blur-sm">
          <Package className="size-4 text-blue-100" />
        </div>
        <span className="text-xs font-semibold text-blue-50 sm:text-sm">
          Total Orders
        </span>
      </div>
      <div className="mb-1 text-lg font-bold text-white sm:text-xl lg:text-2xl">
        {orders}
      </div>
      <div className="text-xs font-medium text-blue-100/80">Completed</div>
    </div>
  )
}

function NextAnalysisCard({
  evaluationDate,
  daysLeft,
}: {
  evaluationDate: string
  daysLeft: number
}) {
  return (
    <div className="rounded-lg border border-white/20 bg-gradient-to-br from-orange-500/30 via-amber-500/25 to-yellow-600/30 p-3 shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-105 hover:shadow-xl sm:p-4">
      <div className="mb-2 flex items-center space-x-2">
        <div className="rounded-lg bg-orange-400/20 p-1.5 backdrop-blur-sm">
          <Calendar className="size-4 text-orange-100" />
        </div>
        <span className="text-xs font-semibold text-orange-50 sm:text-sm">
          Next Analysis
        </span>
      </div>
      <div className="mb-1 text-lg font-bold text-white sm:text-xl lg:text-2xl">
        {formatDateConsistent(evaluationDate)}
      </div>
      <div className="text-xs font-medium text-orange-100/80">
        {daysLeft} days left
      </div>
    </div>
  )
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
    <Card className="w-full">
      {/* Header Section with Beautiful Gradient Background */}
      <div
        className={`${levelInfo.color} relative overflow-hidden rounded-t-lg p-6 text-white`}
      >
        {/* Subtle overlay pattern */}
        <div className="absolute inset-0 bg-black/10 backdrop-blur-[0.5px]" />
        <div className="relative z-10">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="rounded-full border border-white/20 bg-white/15 p-2 backdrop-blur-sm">
                <span className="text-xl sm:text-2xl">{levelInfo.badge}</span>
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight sm:text-2xl lg:text-3xl">
                  {levelInfo.name}
                </h2>
                <p className="text-xs font-medium text-white/90 sm:text-sm">
                  Since {formatDateConsistent(createdAt)}
                </p>
              </div>
            </div>
            <Badge
              className="border-white/30 bg-white/20 px-2 py-1 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/30 sm:text-sm"
              variant="secondary"
            >
              {formattedSellerLevel}
            </Badge>
          </div>
          <div className="relative z-10 grid grid-cols-1 gap-3 md:grid-cols-3">
            {/* Total Earnings - Emerald Gradient */}
            <EarningsCard earnings={lifetimeEarnings} />

            {/* Total Orders - Blue Gradient */}
            <OrdersCard orders={lifetimeOrders} />

            {/* Next Analysis Date - Orange Gradient */}
            <NextAnalysisCard
              daysLeft={daysLeft}
              evaluationDate={nextEvaluationDate}
            />
          </div>
        </div>
      </div>

      {/* Performance Requirements Section */}
      <CardContent className="bg-gradient-to-br from-slate-50/50 to-white p-6">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <Target className="size-5 text-primary" />
            </div>
            <CardTitle className="text-xl font-bold text-slate-800">
              Performance Requirements
            </CardTitle>
          </div>
          {progressToNextLevel.nextLevel && (
            <Badge
              className="border-primary/20 bg-gradient-to-r from-primary/10 to-primary/5 px-4 py-2 font-semibold text-primary"
              variant="outline"
            >
              Next:{" "}
              {progressToNextLevel.nextLevel
                .replace("_", " ")
                .replace(/\b\w/g, (l) => l.toUpperCase())}
            </Badge>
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
                      {progressToNextLevel.requirements.ordersCompleted.current}{" "}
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
                    <Badge className="bg-emerald-500 hover:bg-emerald-600">
                      ✓
                    </Badge>
                  ) : (
                    <Badge className="bg-slate-100" variant="secondary">
                      -
                    </Badge>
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
                      {progressToNextLevel.requirements.earnings.current} /{" "}
                      {progressToNextLevel.requirements.earnings.required}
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
                    <Badge className="bg-emerald-500 hover:bg-emerald-600">
                      ✓
                    </Badge>
                  ) : (
                    <Badge className="bg-slate-100" variant="secondary">
                      -
                    </Badge>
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
                    <Badge className="bg-emerald-500 hover:bg-emerald-600">
                      ✓
                    </Badge>
                  ) : (
                    <Badge className="bg-slate-100" variant="secondary">
                      -
                    </Badge>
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
                      (progressToNextLevel.requirements.onTimeDelivery.current /
                        progressToNextLevel.requirements.onTimeDelivery
                          .required) *
                        100
                    )}
                  />
                  {progressToNextLevel.requirements.onTimeDelivery.met ? (
                    <Badge className="bg-emerald-500 hover:bg-emerald-600">
                      ✓
                    </Badge>
                  ) : (
                    <Badge className="bg-slate-100" variant="secondary">
                      -
                    </Badge>
                  )}
                </div>
              </div>

              {/* Reports */}
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
                <div className="flex items-center space-x-3">
                  <div className="rounded-lg bg-red-100 p-2">
                    <div className="flex size-4 items-center justify-center rounded-full bg-red-500">
                      <span className="text-xs font-bold text-white">!</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-800">
                      Reports
                    </div>
                    <div className="text-xs text-slate-500">
                      {progressToNextLevel.requirements.reports.current} /{" "}
                      {progressToNextLevel.requirements.reports.maxAllowed} max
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
                    <Badge className="bg-emerald-500 hover:bg-emerald-600">
                      ✓
                    </Badge>
                  ) : (
                    <Badge
                      className="bg-red-500 hover:bg-red-600"
                      variant="destructive"
                    >
                      ✗
                    </Badge>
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
              Congratulations! You&apos;ve achieved the highest seller level.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
