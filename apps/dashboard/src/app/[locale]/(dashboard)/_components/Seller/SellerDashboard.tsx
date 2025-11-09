/* eslint-disable @typescript-eslint/no-unnecessary-condition */
"use client"

import { useEffect, useMemo, useState } from "react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@package/ui/tabs"
import { formatCurrencyCompact } from "@package/utils"
import { keepPreviousData } from "@tanstack/react-query"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import type { SellerMetrics } from "@/lib/types/seller"
import type { $Enums } from "@prisma/client"

import { api } from "@/lib/trpc/react"
import { calculateProgressFromAnalytics } from "@/lib/utils/sellerProgress"

import { SellerAnalyticsCard } from "./components/SellerAnalyticsCard"
import { SellerFarms } from "./Farms"
import { SellerOrderActivities, SellerOrders } from "./Orders"
import { GovernmentPortals } from "../Client/components/GovernmentPortals"

export function SellerDashboard(): JSX.Element {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const initialTab = (searchParams.get("tab") ?? "orders") as "orders" | "farms"
  const [activeTab, setActiveTab] = useState<typeof initialTab>(initialTab)

  // Keep state in sync if the URL changes (e.g., via back/forward navigation)
  useEffect(() => {
    const next = (searchParams.get("tab") ?? "orders") as
      | "orders"
      // | "contracts"
      | "farms"
    setActiveTab(next)
  }, [searchParams])

  const analyticsQuery = api.seller.getDashboardAnalytics.useQuery(undefined, {
    placeholderData: keepPreviousData,
    // Override global staleTime to allow refetching for fresh data
    // This ensures cache is updated when data changes on server
    staleTime: 5 * 60 * 60 * 1000, // 5 hours: analytics change infrequently
    // Refetch on mount to ensure we have latest data when component loads
    refetchOnMount: true,
    // Refetch when window regains focus to keep data fresh
    refetchOnWindowFocus: true,
    // React Query automatically updates cache and re-renders when new data arrives
    // keepPreviousData only shows old data DURING fetch, new data replaces it immediately
  })

  // Build metrics, falling back to a lightweight placeholder while loading
  const metrics = useMemo((): SellerMetrics => {
    const now = new Date()
    const createdAtIso = now.toISOString()
    const nextEvalIso = new Date(
      now.getTime() + 60 * 24 * 60 * 60 * 1000
    ).toISOString()

    if (!analyticsQuery.data) {
      return {
        userId: "",
        sellerName: null,
        sellerLevel: "NEW_SELLER" as $Enums.SellerLevel,
        createdAt: createdAtIso,
        lastEvaluatedAt: null,
        nextEvaluationDate: nextEvalIso,
        ordersCompleted60d: 0,
        averageRating60d: 0,
        lifetimeOrders: 0,
        lifetimeEarnings: formatCurrencyCompact(0),
        lifetimeContractsCompleted: 0,
        reportedOrdersLast60Days: 0,
        lastReportedAt: null,
        progressToNextLevel: {
          currentLevel: "NEW_SELLER" as $Enums.SellerLevel,
          nextLevel: "LEVEL_1" as $Enums.SellerLevel,
          requirements: {
            totalActiveDays: { current: 0, required: 60, met: false },
            ordersCompleted: { current: 0, required: 10, met: false },
            rating: { current: 0, required: 4.5, met: false },
            reports: { current: 0, maxAllowed: 1, met: true },
          },
          overallProgress: 0,
        },
      }
    }

    const d = analyticsQuery.data

    // Calculate progress from real API data
    const progress = calculateProgressFromAnalytics({
      averageRatingSinceLastAnalysis: d.averageRatingSinceLastAnalysis,
      ordersCompletedSinceLastAnalysis: d.ordersCompletedSinceLastAnalysis,
      reportsCountSinceLastAnalysis: d.reportsCountSinceLastAnalysis,
      sellerLevel: (d.sellerLevel as $Enums.SellerLevel | null) ?? null,
      totalActiveDays: d.totalActiveDays,
    })

    // Build complete metrics object from API data
    return {
      userId: d.userId,
      sellerName: d.userName ?? null,
      sellerLevel: (d.sellerLevel as $Enums.SellerLevel) ?? "NEW_SELLER",
      createdAt: d.sellerSinceIso,
      lastEvaluatedAt: null, // Not available from API yet
      nextEvaluationDate: d.nextEvaluationDateIso,
      // 60-day metrics (from last analysis)
      ordersCompleted60d: d.ordersCompletedSinceLastAnalysis,
      averageRating60d: d.averageRatingSinceLastAnalysis,
      // Lifetime metrics
      lifetimeOrders: d.totalOrdersCompleted,
      lifetimeEarnings: formatCurrencyCompact(d.totalEarningsLifetime),
      lifetimeContractsCompleted: 0, // Not available from API yet
      // Report tracking
      reportedOrdersLast60Days: d.reportsCountSinceLastAnalysis,
      lastReportedAt: null, // Not available from API yet
      // Progress calculated from API data
      progressToNextLevel: progress,
    }
  }, [analyticsQuery.data])

  // Never block the page with a skeleton: always render content and pass loading flags down

  return (
    <div className="space-y-6">
      {/* Analytics Card */}
      <SellerAnalyticsCard
        loading={analyticsQuery.isFetching}
        metrics={metrics}
      />

      {/* Government Price Portals */}
      <GovernmentPortals closable />

      {/* Main Content Tabs */}
      <Tabs
        className="w-full"
        value={activeTab}
        onValueChange={(value) => {
          const next = value as "orders" | "farms"
          setActiveTab(next)
          const params = new URLSearchParams(searchParams.toString())
          params.set("tab", next)
          router.replace(`${pathname}?${params.toString()}`, { scroll: false })
        }}
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="orders">My Orders</TabsTrigger>
          <TabsTrigger value="farms">My Farms</TabsTrigger>
        </TabsList>

        <TabsContent className="space-y-6" value="orders">
          <SellerOrders />
          <SellerOrderActivities />
        </TabsContent>

        {/* <TabsContent className="space-y-6" value="contracts">
          <SellerContracts />
          <SellerContractActivities maxItems={3} />
        </TabsContent> */}

        <TabsContent className="space-y-6" value="farms">
          <SellerFarms />
        </TabsContent>
      </Tabs>
    </div>
  )
}
