/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order */
"use client"

import { useTranslation } from "react-i18next"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Spinner } from "@package/ui/spinner"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"
import { api } from "@/lib/trpc/react"

import { SellerOrderListItem } from "./SellerOrderListItem"

export function SellerOrders() {
  const { t } = useTranslation("dashboard")
  const router = useRouter()
  const { locale } = useLocale()

  // Fetch recent orders from API with refetch on focus
  const { data: recentOrdersData, isLoading } = api.seller.getOrders.useQuery(
    undefined,
    {
      // Keep previous list visible during background refresh
      placeholderData: (prev) => prev,
      // Reasonable freshness window to reduce API costs
      staleTime: 30 * 60 * 1000, // 30 minutes: recent but not hyper-fresh
      refetchOnWindowFocus: true,
      // Removed refetchOnMount: true - parent SellerDashboard already invalidates on mount
      refetchOnReconnect: true,
    }
  )

  // Extract orders and total count from the response
  const recentOrders = recentOrdersData?.orders
  const totalOrdersCount = recentOrdersData?.totalCount

  const handleViewAllOrders = () => {
    router.push(`/${locale}/seller/orders/all`)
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
        {recentOrders.map((order) => (
          <SellerOrderListItem
            key={order.id}
            buyerLocation={order.buyerLocation}
            buyerName={order.buyerName}
            buyerServiceFee={order.buyerServiceFee}
            deliveryDate={order.deliveryDate}
            deliveryDistrict={order.deliveryDistrict}
            deliveryProvince={order.deliveryProvince}
            deliveryTehsil={order.deliveryTehsil}
            deliveryTimeSlot={order.deliveryTimeSlot}
            expiresAt={order.expiresAt}
            hasOwnVehicle={order.hasOwnVehicle}
            id={order.id}
            myOfferStatus={order.myOfferStatus || "NO_OFFER"}
            noBuyerFee={order.noBuyerFee}
            offerExpiresAt={order.offerExpiresAt}
            productType={order.productType}
            quantity={order.quantity}
            status={order.status}
            totalAmount={order.totalAmount}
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
        {/* <p className="text-sm text-muted-foreground">
          Track your confirmed orders, pending offers, and manage deliveries
        </p> */}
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
