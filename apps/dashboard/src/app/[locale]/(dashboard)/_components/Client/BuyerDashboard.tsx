/* eslint-disable react/jsx-max-depth, import/order, react/jsx-sort-props */
"use client"
import { useEffect } from "react"
import { Button } from "@package/ui/button"
import { Card, CardHeader, CardTitle } from "@package/ui/card"
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@package/ui/tabs"
import { areOrdersOpen } from "@package/utils"
import {
  //  usePathname,
  useRouter,
  //  useSearchParams
} from "next/navigation"

import { useLocale } from "@/hooks/useLocale"
import { api } from "@/lib/trpc/react"

import { BuyerAnalyticsCard } from "./components/BuyerAnalyticsCard"
import { GovernmentPortals } from "./components/GovernmentPortals"
// import { ContractActivityCard, RecentContracts } from "./Contracts"
import { RecentOrders } from "./Orders"
import { ReferralEarnings, ReferralSection } from "../Referral"
import { OrderActivities } from "./Orders/components/OrderActivities"

export function BuyerDashboard() {
  const router = useRouter()
  const { locale } = useLocale()
  const utils = api.useUtils()
  // const searchParams = useSearchParams()
  // const pathname = usePathname()
  // Tabs commented out for MVP - only showing orders
  // const initialTab = (searchParams.get("tab") ?? "orders") as
  //   | "orders"
  //   | "contracts"
  // const [activeTab, setActiveTab] = useState<typeof initialTab>(initialTab)

  // Invalidate all buyer-related queries on mount to trigger silent background refetch
  useEffect(() => {
    void Promise.all([
      utils.buyer.getAnalytics.invalidate(),
      utils.buyer.getRecentOrders.invalidate(),
      utils.buyer.getAllOrders.invalidate(),
      utils.buyer.getActivities.invalidate(),
    ])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run on mount

  // Fetch buyer analytics from API with sane defaults
  const {
    data: buyerAnalytics,
    isLoading: isAnalyticsLoading,
    isFetching,
  } = api.buyer.getAnalytics.useQuery(undefined, {
    placeholderData: (prev) => prev, // keepPreviousData behavior
    staleTime: 5 * 60 * 60 * 1000, // 5 hours: analytics change infrequently
    // Removed refetchOnMount: true - already invalidated on mount above
    refetchOnWindowFocus: true, // refresh when user returns
    refetchOnReconnect: true, // network reconnect
  })

  // Extract referral data from API response
  const referralData = buyerAnalytics?.referralData
  const isReferralLoading = isAnalyticsLoading || isFetching

  // Calculate derived values
  const sellerRefs = referralData?.totalReferrals.sellers ?? 0
  const buyerRefs = referralData?.totalReferrals.buyers ?? 0
  const deliveredOrdersCount = buyerAnalytics?.totalOrdersCompleted ?? 0
  const refKey = referralData?.refKey ?? null
  const totalEarned = referralData?.totalEarned ?? 0
  const availableToWithdraw = referralData?.availableToWithdraw ?? 0
  const withdrawn = totalEarned - availableToWithdraw

  // Calculate canWithdraw: true only if available amount >= 1000 (minimum withdrawal amount)
  // No time restrictions - users can withdraw anytime as long as they meet the minimum amount
  const MINIMUM_WITHDRAWAL_AMOUNT = 1000
  const canWithdraw = availableToWithdraw >= MINIMUM_WITHDRAWAL_AMOUNT

  // Check if orders are open based on global business rule
  const ordersOpen = areOrdersOpen()

  // Tabs commented out for MVP - only showing orders
  // Keep state in sync if the URL changes (e.g., via back/forward navigation)
  // useEffect(() => {
  //   const next = (searchParams.get("tab") ?? "orders") as "orders" | "contracts"
  //   setActiveTab(next)
  // }, [searchParams])

  return (
    <>
      {/* Floating Create Order Button */}
      <Button
        className="fixed bottom-6 right-6 z-50 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3 text-white shadow-lg transition-all duration-300 hover:from-orange-600 hover:to-orange-700 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:from-orange-500 disabled:hover:to-orange-600"
        disabled={!ordersOpen}
        title={ordersOpen ? "Order now" : "Orders opening on 1st Jan 2026"}
        onClick={() => router.push(`/${locale}/client/orders/new`)}
      >
        {ordersOpen ? "Order now" : "Orders Opening Soon"}
      </Button>

      <div className="space-y-6">
        {/* Analytics Card */}
        <BuyerAnalyticsCard
          isLoading={isAnalyticsLoading || isFetching}
          metrics={buyerAnalytics}
          referralSummary={{
            sellerRefs,
            buyerRefs,
            deliveredOrders: deliveredOrdersCount,
          }}
        />

        {/* Referral Section */}
        <ReferralSection isLoading={isReferralLoading} refKey={refKey} />

        {/* Referral Earnings */}
        <ReferralEarnings
          isLoading={isReferralLoading}
          transactionsHref={`/${locale}/referrals/transactions`}
          earnings={{
            totalEarned,
            availableToWithdraw,
            withdrawn,
            deliveredOrdersCount,

            canWithdraw,
          }}
          onWithdraw={() => {
            // TODO: Implement withdrawal API call
          }}
        />

        {/* Government Price Portals */}
        <GovernmentPortals closable />

        {/* Main Content - Tabs commented out for MVP, only showing orders */}
        {/* <Tabs
        className="w-full"
        value={activeTab}
        onValueChange={(value) => {
          const next = value as "orders" | "contracts"
          setActiveTab(next)
          const params = new URLSearchParams(searchParams.toString())
          params.set("tab", next)
          router.replace(`${pathname}?${params.toString()}`, { scroll: false })
        }}
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="orders">My Orders</TabsTrigger>
          <TabsTrigger value="contracts">My Contracts</TabsTrigger>
        </TabsList>

        <TabsContent className="space-y-6" value="orders"> */}
        <div className="space-y-6">
          {/* Order Management Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-lg sm:text-xl">Order Management</span>
                {ordersOpen ? (
                  <Button
                    className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg transition-all duration-300 hover:from-green-600 hover:to-green-700 hover:shadow-xl sm:w-auto"
                    onClick={() => router.push(`/${locale}/client/orders/new`)}
                  >
                    Order now
                  </Button>
                ) : (
                  <Button
                    aria-disabled="true"
                    className="w-full cursor-not-allowed bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg transition-all duration-300 hover:from-green-600 hover:to-green-700 hover:shadow-xl sm:w-auto"
                  >
                    Orders opening soon
                  </Button>
                )}
              </CardTitle>
              {ordersOpen ? (
                <p className="text-sm text-muted-foreground">
                  💰 Order now and{" "}
                  <button
                    className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-green-600 underline-offset-2 hover:underline"
                    type="button"
                    onClick={() => router.push(`/${locale}/client/orders/new`)}
                  >
                    save money
                  </button>
                  ! Get better prices directly from nearby farms on bulk
                  orders—no middlemen, no delays.
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  From <span className="font-semibold">1 January 2026</span>,
                  tap this button to create order and receive multiple offers
                  from verified poultry farmers. Until then, build your network,
                  invite friends, and warm up your referral earnings.
                </p>
              )}
            </CardHeader>
          </Card>

          {/* Recent Orders - Priority Section */}
          <RecentOrders />

          {/* Order Activities */}
          <OrderActivities />
        </div>
        {/* </TabsContent> */}

        {/* Contracts tab commented out for MVP */}
        {/* <TabsContent className="space-y-6" value="contracts">
          <Card>
            <CardHeader>
              <CardTitle className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-lg sm:text-xl">Contract Management</span>
                <Button
                  className="w-full bg-orange-600 text-white shadow hover:bg-orange-700 sm:w-auto"
                  onClick={() => router.push(`/${locale}/client/contracts/new`)}
                >
                  Create Contract
                </Button>
              </CardTitle>
            </CardHeader>
          </Card>

          <RecentContracts
          // onCancelContract={(contractId, reason) => {
          //   // TODO: Implement cancel contract API call and toast
          //   // Cancel contract logic will be implemented here
          // }}
          // onPauseResume={(contractId, paused) => {
          //   // TODO: Implement pause/resume contract API call and toast
          //   // Pause/resume contract logic will be implemented here
          // }}
          />

          <ContractActivityCard maxItems={3} />
        </TabsContent>
      </Tabs> */}
      </div>
    </>
  )
}
