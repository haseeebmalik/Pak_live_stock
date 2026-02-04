/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order */
"use client"

import { useTranslation } from "react-i18next"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Spinner } from "@package/ui/spinner"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"
import { api } from "@/lib/trpc/react"

import { OrderListItem } from "./OrderListItem"

export function RecentOrders() {
  const router = useRouter()
  const { locale } = useLocale()
  const { t } = useTranslation("dashboard")

  // Fetch recent orders from API with refetch on focus
  const { data: recentOrdersData, isLoading } =
    api.buyer.getRecentOrders.useQuery(undefined, {
      // Keep previous list visible during background refresh
      placeholderData: (prev) => prev,
      // Reasonable freshness window to reduce API costs
      staleTime: 30 * 60 * 1000, // 30 minutes: recent but not hyper-fresh
      refetchOnWindowFocus: true,
      // Removed refetchOnMount: true - parent BuyerDashboard already invalidates on mount
      refetchOnReconnect: true,
    })

  // Extract orders and total count from the response
  const recentOrders = recentOrdersData?.orders
  const totalOrdersCount = recentOrdersData?.totalCount

  const handleViewAllOrders = () => {
    router.push(`/${locale}/client/orders/all`)
  }

  let content: JSX.Element
  if (isLoading && !recentOrdersData) {
    content = (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-8" />
      </div>
    )
  } else if (recentOrders && recentOrders.length > 0) {
    content = (
      <>
        {recentOrders
          .filter((o) => !o.isRecurringOrder)
          .map((order) => (
            <OrderListItem
              key={order.id}
              activeOffersCount={order.activeOffersCount}
              buyerServiceFee={order.buyerServiceFee}
              deliveryDate={order.deliveryDate}
              deliveryDistrict={order.deliveryDistrict}
              deliveryProvince={order.deliveryProvince}
              deliveryTehsil={order.deliveryTehsil}
              deliveryTimeSlot={order.deliveryTimeSlot}
              driverName={order.driverName}
              driverPhone={order.driverPhone}
              expiresAt={order.expiresAt}
              hasOwnVehicle={order.hasOwnVehicle}
              id={order.id}
              isRecurringOrder={order.isRecurringOrder}
              noBuyerFee={order.noBuyerFee}
              productType={order.productType}
              quantity={order.quantity}
              status={order.status}
              totalAmount={order.totalAmount}
              vehicleNumber={order.vehicleNumber}
              autoConfirmAtIso={(() => {
                const v = (order as { autoConfirmAt?: string | Date })
                  .autoConfirmAt
                if (!v) return undefined
                return typeof v === "string" ? v : v.toISOString()
              })()}
            />
          ))}
      </>
    )
  } else {
    content = (
      <div className="flex items-center justify-center py-8">
        <div className="text-sm text-muted-foreground">
          {t("recentOrders.noRecentOrders")}
        </div>
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{t("recentOrders.title")}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">{content}</div>
        {totalOrdersCount && totalOrdersCount > 6 ? (
          <div className="mt-4 border-t pt-4">
            <Button
              className="w-full"
              variant="outline"
              onClick={handleViewAllOrders}
            >
              {t("recentOrders.viewAllOrders")}
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
