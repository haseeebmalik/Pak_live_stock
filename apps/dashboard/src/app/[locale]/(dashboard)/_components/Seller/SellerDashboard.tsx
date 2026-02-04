/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order, react/jsx-sort-props */
"use client"

import { useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@package/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@package/ui/tabs"
import { formatCurrencyCompact } from "@package/utils"
import { keepPreviousData } from "@tanstack/react-query"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import type { SellerMetrics } from "@/lib/types/seller"

import { useLocale } from "@/hooks/useLocale"
import { getMarketingUrl } from "@/lib/marketing-url"
import { api } from "@/lib/trpc/react"
import { useToast } from "@package/ui/toast"

import { SellerAnalyticsCard } from "./components/SellerAnalyticsCard"
import { SellerFarms } from "./Farms"
import { SellerOrderActivities, SellerOrders } from "./Orders"
import { GovernmentPortals } from "../Client/components/GovernmentPortals"
import { CommissionCard, ReferralEarnings, ReferralSection } from "../Referral"

export function SellerDashboard(): JSX.Element {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const { locale } = useLocale()
  const { t } = useTranslation("dashboard")
  const utils = api.useUtils()
  const { toast } = useToast()
  const initialTab = (searchParams.get("tab") ?? "orders") as "orders" | "farms"
  const [activeTab, setActiveTab] = useState<typeof initialTab>(initialTab)
  const marketingUrl = getMarketingUrl()

  // Invalidate all seller-related queries on mount to trigger silent background refetch
  useEffect(() => {
    void Promise.all([
      utils.seller.getDashboardAnalytics.invalidate(),
      utils.seller.getServiceFeeData.invalidate(),
      utils.seller.getOrders.invalidate(),
      utils.seller.getActivities.invalidate(),
    ])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run on mount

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

  // Separate query for service fee data
  const serviceFeeQuery = api.seller.getServiceFeeData.useQuery(undefined, {
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 60 * 1000, // 5 hours: service fee data changes infrequently
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true, // Refetch when internet reconnects
    // No polling needed: data updates on mount, window focus, reconnect, or when stale after 5 hours
  })

  // Extract referral data from API response
  const referralData = analyticsQuery.data?.referralData
  const isReferralLoading =
    analyticsQuery.isLoading || analyticsQuery.isFetching

  const initiateServiceFeePayment =
    api.seller.initiateServiceFeePayment.useMutation()

  // Build metrics, falling back to a lightweight placeholder while loading
  const metrics = useMemo((): SellerMetrics => {
    const now = new Date()
    const createdAtIso = now.toISOString()

    if (!analyticsQuery.data) {
      return {
        userId: "",
        sellerName: null,
        createdAt: createdAtIso,
        lifetimeOrders: 0,
        lifetimeEarnings: formatCurrencyCompact(0),
        sellerRating: null,
        sellerReviewCount: 0,
      }
    }

    const d = analyticsQuery.data

    // Build complete metrics object from API data
    return {
      userId: d.userId,
      sellerName: d.userName ?? null,
      createdAt: d.sellerSinceIso,
      // Lifetime metrics
      lifetimeOrders: d.totalOrdersCompleted,
      lifetimeEarnings: formatCurrencyCompact(d.totalEarningsLifetime),
      sellerRating: d.sellerRating,
      sellerReviewCount: d.sellerReviewCount,
    }
  }, [analyticsQuery.data])

  return (
    <>
      {/* Floating Start Selling Button */}
      <Button
        className="fixed bottom-6 right-6 z-50 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3 text-white shadow-lg transition-all duration-300 hover:from-orange-600 hover:to-orange-700 hover:shadow-xl"
        onClick={() =>
          window.open(marketingUrl, "_blank", "noopener,noreferrer")
        }
        title={t("seller.startSelling")}
      >
        {t("seller.startSelling")}
      </Button>

      <div className="space-y-6">
        {/* Analytics Card */}
        <SellerAnalyticsCard
          loading={analyticsQuery.isFetching}
          metrics={metrics}
          referralSummary={{
            sellerRefs: referralData?.totalReferrals.sellers ?? 0,
            buyerRefs: referralData?.totalReferrals.buyers ?? 0,
            deliveredOrders: analyticsQuery.data?.totalOrdersCompleted ?? 0,
          }}
        />

        {/* Referral Section */}
        <ReferralSection
          isLoading={isReferralLoading}
          refKey={referralData?.refKey ?? null}
        />

        {/* Referral Earnings */}
        <ReferralEarnings
          isLoading={isReferralLoading}
          transactionsHref={`/${locale}/referrals/transactions`}
          earnings={{
            totalEarned: referralData?.totalEarned ?? 0,
            availableToWithdraw: referralData?.availableToWithdraw ?? 0,
            withdrawn:
              (referralData?.totalEarned ?? 0) -
              (referralData?.availableToWithdraw ?? 0),
            deliveredOrdersCount:
              analyticsQuery.data?.totalOrdersCompleted ?? 0,
            canWithdraw: (referralData?.availableToWithdraw ?? 0) >= 1000, // Minimum withdrawal amount
          }}
          onWithdraw={() => {
            // TODO: Implement withdrawal API call
          }}
        />

        {/* Service Fee Card - Seller Only */}
        <CommissionCard
          data={serviceFeeQuery.data}
          isLoading={serviceFeeQuery.isFetching}
          transactionsHref={`/${locale}/service-fee/transactions`}
          onPayNow={async () => {
            try {
              const result = await initiateServiceFeePayment.mutateAsync({
                locale,
              })

              const form = document.createElement("form")
              form.method = result.method
              form.action = result.action

              Object.entries(result.fields).forEach(([key, value]) => {
                const input = document.createElement("input")
                input.type = "hidden"
                input.name = key
                input.value = String(value ?? "")
                form.appendChild(input)
              })

              document.body.appendChild(form)
              form.submit()
            } catch (error) {
              console.error(error)
              toast({
                title: t("seller.serviceFeePaymentError"),
                description: t("seller.serviceFeePaymentErrorDesc"),
                variant: "destructive",
              })
            }
          }}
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
            router.replace(`${pathname}?${params.toString()}`, {
              scroll: false,
            })
          }}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="orders">{t("seller.myOrders")}</TabsTrigger>
            <TabsTrigger value="farms">{t("seller.myFarms")}</TabsTrigger>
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
    </>
  )
}
