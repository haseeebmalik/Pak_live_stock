"use client"

import { useEffect, useState } from "react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@package/ui/tabs"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { mockSellerMetrics } from "@/lib/mock/sellerData"

import { SellerAnalyticsCard } from "./components/SellerAnalyticsCard"
import { SellerContractActivities, SellerContracts } from "./Contracts"
import { SellerFarms } from "./Farms"
import { SellerOrderActivities, SellerOrders } from "./Orders"

// Import mock data

export function SellerDashboard(): JSX.Element {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const initialTab = (searchParams.get("tab") ?? "orders") as
    | "orders"
    | "contracts"
    | "farms"
  const [activeTab, setActiveTab] = useState<typeof initialTab>(initialTab)

  // Keep state in sync if the URL changes (e.g., via back/forward navigation)
  useEffect(() => {
    const next = (searchParams.get("tab") ?? "orders") as
      | "orders"
      | "contracts"
      | "farms"
    setActiveTab(next)
  }, [searchParams])

  return (
    <div className="space-y-6">
      {/* Analytics Card */}
      <SellerAnalyticsCard metrics={mockSellerMetrics} />

      {/* Main Content Tabs */}
      <Tabs
        className="w-full"
        value={activeTab}
        onValueChange={(value) => {
          const next = value as "orders" | "contracts" | "farms"
          setActiveTab(next)
          const params = new URLSearchParams(searchParams.toString())
          params.set("tab", next)
          router.replace(`${pathname}?${params.toString()}`, { scroll: false })
        }}
      >
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="orders">My Orders</TabsTrigger>
          <TabsTrigger value="contracts">My Contracts</TabsTrigger>
          <TabsTrigger value="farms">My Farms</TabsTrigger>
        </TabsList>

        <TabsContent className="space-y-6" value="orders">
          <SellerOrders />
          <SellerOrderActivities />
        </TabsContent>

        <TabsContent className="space-y-6" value="contracts">
          <SellerContracts />
          <SellerContractActivities maxItems={3} />
        </TabsContent>

        <TabsContent className="space-y-6" value="farms">
          <SellerFarms />
        </TabsContent>
      </Tabs>
    </div>
  )
}
