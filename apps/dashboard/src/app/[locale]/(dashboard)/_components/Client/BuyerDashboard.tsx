/* eslint-disable react/jsx-max-depth */
"use client"

// import { useEffect, useState } from "react"

import { Button } from "@package/ui/button"
import { Card, CardHeader, CardTitle } from "@package/ui/card"
import { DollarSign } from "lucide-react"
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@package/ui/tabs"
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
import { OrderActivities } from "./Orders/components/OrderActivities"

export function BuyerDashboard() {
  const router = useRouter()
  const { locale } = useLocale()
  // const searchParams = useSearchParams()
  // const pathname = usePathname()
  // Tabs commented out for MVP - only showing orders
  // const initialTab = (searchParams.get("tab") ?? "orders") as
  //   | "orders"
  //   | "contracts"
  // const [activeTab, setActiveTab] = useState<typeof initialTab>(initialTab)

  // Fetch buyer analytics from API with sane defaults
  const {
    data: buyerAnalytics,
    isLoading: isAnalyticsLoading,
    isFetching,
  } = api.buyer.getAnalytics.useQuery(undefined, {
    placeholderData: (prev) => prev, // keepPreviousData behavior
    staleTime: 5 * 60 * 60 * 1000, // 5 hours: analytics change infrequently
    refetchOnMount: true, // ensure latest on mount if stale
    refetchOnWindowFocus: true, // refresh when user returns
    refetchOnReconnect: true, // network reconnect
  })

  // Tabs commented out for MVP - only showing orders
  // Keep state in sync if the URL changes (e.g., via back/forward navigation)
  // useEffect(() => {
  //   const next = (searchParams.get("tab") ?? "orders") as "orders" | "contracts"
  //   setActiveTab(next)
  // }, [searchParams])

  return (
    <div className="space-y-6">
      {/* Analytics Card */}
      <BuyerAnalyticsCard
        isLoading={isAnalyticsLoading || isFetching}
        metrics={buyerAnalytics}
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
        {/* Create Order Button */}
        <Card>
          <CardHeader>
            <CardTitle className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-lg sm:text-xl">Order Management</span>
              <Button
                className="w-full bg-orange-600 text-white shadow hover:bg-orange-700 sm:w-auto"
                onClick={() => router.push(`/${locale}/client/orders/new`)}
              >
                <span className="mr-2 flex items-center justify-center rounded-full bg-white/20 p-1.5">
                  <DollarSign
                    className="size-4 font-bold text-green-300"
                    strokeWidth={3}
                  />
                </span>
                Order Now
              </Button>
            </CardTitle>
            {/* <p className="text-sm text-muted-foreground">
              Note: Recent Orders below show only independent orders.
              Contract-generated scheduled orders are listed under each
              contract detail page.
            </p> */}
            <p className="text-sm text-muted-foreground">
              💰 Order now and{" "}
              <button
                className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-orange-600 underline transition-colors hover:text-orange-700"
                onClick={() => router.push(`/${locale}/client/orders/new`)}
              >
                save money
              </button>
              ! Get better prices directly from nearby farms—no middlemen, no
              delays.
            </p>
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
  )
}
