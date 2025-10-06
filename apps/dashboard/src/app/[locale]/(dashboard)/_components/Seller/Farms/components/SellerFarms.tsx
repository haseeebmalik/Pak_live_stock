"use client"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"
import {
  getSellerFarms,
  type SellerFarmListItem as SellerFarm,
} from "@/lib/sellerStatusAndDateUtils"

import { SellerFarmListItem } from "./SellerFarmListItem"

export function SellerFarms() {
  const router = useRouter()
  const { locale } = useLocale()

  const handleViewAllFarms = () => {
    router.push(`/${locale}/supplier/farms/all`)
  }

  const farms = getSellerFarms()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>My Farms</span>
          <Button onClick={() => router.push(`/${locale}/supplier/farms/new`)}>
            Add Farm
          </Button>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Manage your farms and track their performance
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {farms.map((farm: SellerFarm) => (
            <SellerFarmListItem
              key={farm.id}
              activeContracts={farm.activeContracts}
              averageOrderValue={farm.averageOrderValue}
              capacityUtilization={farm.capacityUtilization}
              createdAt={farm.createdAt}
              currentSellingCapacity={farm.currentSellingCapacity}
              id={farm.id}
              isVerified={farm.isVerified}
              lastOrderDate={farm.lastOrderDate}
              location={farm.location}
              name={farm.name}
              ordersCompleted30d={farm.ordersCompleted30d}
              revenue30d={farm.revenue30d}
              status={farm.status}
              subType={farm.subType}
              totalCapacity={farm.totalCapacity}
              totalOrders={farm.totalOrders}
              type={farm.type}
            />
          ))}
        </div>
        <div className="mt-4 border-t pt-4">
          <Button
            className="w-full"
            variant="outline"
            onClick={handleViewAllFarms}
          >
            View All Farms
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
