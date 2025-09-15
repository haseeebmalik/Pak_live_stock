"use client"

import type { ComponentType } from "react"

import { FarmType, OrderStatus } from "@package/db"
import { Badge } from "@package/ui/badge"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Separator } from "@package/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@package/ui/tabs"
import { AlertTriangle, Package, TrendingUp } from "lucide-react"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"

import { OrderActionButtons } from "./OrderManagement/OrderActionButtons"
import { OrderPlacement } from "./OrderManagement/OrderPlacement"
import { PriceAnalytics } from "./PriceAnalytics/PriceAnalytics"

// TODO: Move these types to a separate types file
interface RecentOrder {
  id: string
  productType: FarmType
  quantity: string
  totalAmount: string
  status: OrderStatus
  deliveryDate?: string
  hasOwnVehicle?: boolean
  marketRate?: string
  bidsCount?: number
  expiresAt?: string
}

// Removed unused BidRow type

interface TrackingRow {
  id: string
  orderId: string
  status: OrderStatus
  lastUpdate: string
  whatsappLink?: string
}

// Priority KPI cards that buyers need to see first
interface KpiCard {
  title: string
  value: string
  sub?: string
  status?: "urgent" | "warning" | "success" | "info"
  icon?: ComponentType<{ className?: string }>
}

// TODO: Move mock data to separate data files
const kpiCards: KpiCard[] = [
  {
    title: "Orders Pending",
    value: "7",
    sub: "Awaiting bids & negotiation",
    status: "urgent",
    icon: AlertTriangle,
  },
  {
    title: "Active Orders",
    value: "1",
    sub: "Confirmed & processing",
    status: "success",
    icon: Package,
  },
  {
    title: "Avg. Savings",
    value: "12.3%",
    sub: "vs market rate",
    status: "success",
    icon: TrendingUp,
  },
]

// TODO: Move to separate data file
const recentOrders: RecentOrder[] = [
  {
    id: "ORD-1023",
    productType: FarmType.CHICKEN,
    quantity: "1,200 kg",
    totalAmount: "PKR 648,000",
    status: OrderStatus.PENDING,
    deliveryDate: "2025-09-12",
    hasOwnVehicle: false,
    marketRate: "PKR 550/kg",
    bidsCount: 4,
    expiresAt: "2025-09-11 18:30",
  },
  {
    id: "ORD-1022",
    productType: FarmType.EGG,
    quantity: "800 dozen",
    totalAmount: "PKR 440,000",
    status: OrderStatus.PENDING,
    deliveryDate: "2025-09-11",
    hasOwnVehicle: true,
    marketRate: "PKR 550/dozen",
    bidsCount: 2,
    expiresAt: "2025-09-12 10:00",
  },
  {
    id: "ORD-1021",
    productType: FarmType.CHICKEN,
    quantity: "600 kg",
    totalAmount: "PKR 324,000",
    status: OrderStatus.CONFIRMED,
    deliveryDate: "2025-09-13",
    hasOwnVehicle: false,
    marketRate: "PKR 540/kg",
    bidsCount: 1,
  },
  {
    id: "ORD-1020",
    productType: FarmType.MILK,
    quantity: "200 liters",
    totalAmount: "PKR 120,000",
    status: OrderStatus.PENDING,
    deliveryDate: "2025-09-14",
    hasOwnVehicle: true,
    marketRate: "PKR 600/liter",
    bidsCount: 0,
    expiresAt: "2025-09-17 12:00",
  },
  {
    id: "ORD-1019",
    productType: FarmType.CHICKEN,
    quantity: "800 kg",
    totalAmount: "PKR 432,000",
    status: OrderStatus.DELIVERED,
    deliveryDate: "2025-09-10",
    hasOwnVehicle: false,
    marketRate: "PKR 540/kg",
  },
  {
    id: "ORD-1018",
    productType: FarmType.EGG,
    quantity: "500 dozen",
    totalAmount: "PKR 275,000",
    status: OrderStatus.CANCELLED,
    deliveryDate: "2025-09-15",
    hasOwnVehicle: true,
    marketRate: "PKR 550/dozen",
  },
]

// bids data removed as it was unused

// Recent tracking - only delivered in last 24hrs or currently dispatched
// TODO: Move to separate data file
const tracking: TrackingRow[] = [
  {
    id: "TRK-8007",
    orderId: "ORD-1021",
    status: OrderStatus.DISPATCHED,
    lastUpdate: "Dispatched 2 hours ago - Driver: Ahmad (0300-1234567)",
    whatsappLink:
      "https://wa.me/923001234567?text=Hello!%20I%20am%20your%20delivery%20driver.%20I%20am%20sharing%20my%20live%20location%20so%20you%20can%20track%20me.",
  },
  {
    id: "TRK-8006",
    orderId: "ORD-1019",
    status: OrderStatus.DELIVERED,
    lastUpdate: "Delivered today at 09:10 AM",
  },
  {
    id: "TRK-8008",
    orderId: "ORD-1018",
    status: OrderStatus.CANCELLED,
    lastUpdate: "Cancelled yesterday - Seller unable to fulfill order",
  },
]

// Removed columns as we're using custom UI instead of DataTable

export function BuyerDashboard() {
  const router = useRouter()
  const { locale } = useLocale()

  const handleCancelOrder = (orderId: string, reason: string) => {
    // TODO: Implement cancel order API call and toast
    void orderId
    void reason
  }

  // Navigation handlers
  const handleViewAllOrders = () => {
    router.push(`/${locale}/client/orders/all`)
  }

  // Get status styling for cards
  const getCardStyling = (status?: string) => {
    switch (status) {
      case "urgent":
        return "border-red-200 bg-red-50/50"
      case "warning":
        return "border-yellow-200 bg-yellow-50/50"
      case "success":
        return "border-green-200 bg-green-50/50"
      case "info":
        return "border-blue-200 bg-blue-50/50"
      default:
        return ""
    }
  }

  const getValueColor = (status?: string) => {
    switch (status) {
      case "urgent":
        return "text-red-600"
      case "warning":
        return "text-yellow-600"
      case "success":
        return "text-green-600"
      case "info":
        return "text-blue-600"
      default:
        return "text-gray-900"
    }
  }

  return (
    <div className="space-y-6">
      {/* Priority KPI Cards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((kpi) => {
          const IconComponent = kpi.icon
          return (
            <Card key={kpi.title} className={getCardStyling(kpi.status)}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center text-sm text-muted-foreground">
                  {IconComponent && <IconComponent className="mr-2 size-4" />}
                  {kpi.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p
                  className={`text-3xl font-bold ${getValueColor(kpi.status)}`}
                >
                  {kpi.value}
                </p>
                {kpi.sub && (
                  <p className="text-xs text-muted-foreground">{kpi.sub}</p>
                )}
              </CardContent>
            </Card>
          )
        })}
      </section>

      {/* Main Content Tabs */}
      <Tabs className="w-full" defaultValue="orders">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="orders">My Orders</TabsTrigger>
          <TabsTrigger value="place-order">Place Order</TabsTrigger>
          <TabsTrigger value="analytics">Price Analytics</TabsTrigger>
        </TabsList>

        <TabsContent className="space-y-6" value="analytics">
          <PriceAnalytics />
        </TabsContent>

        <TabsContent className="space-y-6" value="orders">
          {/* Recent Orders - Priority Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Recent Orders</span>
                <Badge variant="secondary">{recentOrders.length} active</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-lg border p-4 transition-colors hover:bg-gray-50/50"
                  >
                    <div className="mb-3 flex items-start justify-between">
                      <div>
                        <h4 className="text-lg font-semibold">{order.id}</h4>
                        <p className="text-sm text-muted-foreground">
                          {order.productType} • {order.quantity}
                        </p>
                        {order.marketRate && (
                          <p className="text-xs text-blue-600">
                            Market Rate: {order.marketRate}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold">{order.totalAmount}</p>
                        <Badge
                          className={(function getBadgeClass() {
                            if (order.status === OrderStatus.PENDING) {
                              if (order.bidsCount && order.bidsCount > 0) {
                                return "bg-orange-100 text-orange-800"
                              }
                              return "bg-gray-100 text-gray-800"
                            }
                            if (order.status === OrderStatus.CONFIRMED)
                              return "bg-green-100 text-green-800"
                            if (order.status === OrderStatus.DISPATCHED)
                              return "bg-blue-100 text-blue-800"
                            if (order.status === OrderStatus.DELIVERED)
                              return "bg-green-100 text-green-800"
                            return "bg-red-100 text-red-800"
                          })()}
                        >
                          {(function getBadgeText() {
                            if (order.status === OrderStatus.PENDING) {
                              if (order.bidsCount && order.bidsCount > 0) {
                                return "Bids Awaiting Response"
                              }
                              return "Waiting for Bids"
                            }
                            return order.status
                          })()}
                        </Badge>
                      </div>
                    </div>

                    <div className="mb-3 grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                      <div>
                        <span className="font-medium">Delivery:</span>{" "}
                        {order.deliveryDate}
                      </div>
                      <div>
                        <span className="font-medium">Transport:</span>{" "}
                        {order.hasOwnVehicle ? "Own Vehicle" : "Need Transport"}
                      </div>
                      <div>
                        <span className="font-medium">Status:</span>{" "}
                        {(function getStatusText() {
                          if (order.status === OrderStatus.PENDING) {
                            if (order.bidsCount && order.bidsCount > 0) {
                              return `${order.bidsCount} bids awaiting response`
                            }
                            return "Waiting for seller bids"
                          }
                          return order.status.toLowerCase()
                        })()}
                      </div>
                      {order.expiresAt && (
                        <div
                          className={(function getExpiryClass() {
                            const noBids =
                              !order.bidsCount || order.bidsCount === 0
                            return order.status === OrderStatus.PENDING &&
                              noBids
                              ? "text-orange-600"
                              : ""
                          })()}
                        >
                          <span className="font-medium">Expires:</span>{" "}
                          {order.expiresAt}
                        </div>
                      )}
                    </div>

                    <OrderActionButtons
                      bidsCount={order.bidsCount}
                      hasBids={Boolean(order.bidsCount && order.bidsCount > 0)}
                      orderId={order.id}
                      size="sm"
                      status={order.status}
                      onCancelOrder={handleCancelOrder}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-4 border-t pt-4">
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={handleViewAllOrders}
                >
                  View All Orders
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Removed Bids Awaiting Response card to avoid duplication */}

          {/* Recent Deliveries & Active Shipments */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <p className="text-sm text-muted-foreground">
                Deliveries from last 24 hours and active shipments
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {tracking.map((track) => (
                  <div
                    key={track.id}
                    className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-gray-50/50"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{track.orderId}</p>
                      <p className="text-sm text-muted-foreground">
                        {track.lastUpdate}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        className={(function getTrackBadgeClass() {
                          if (track.status === OrderStatus.DISPATCHED)
                            return "bg-blue-100 text-blue-800"
                          if (track.status === OrderStatus.DELIVERED)
                            return "bg-green-100 text-green-800"
                          return "bg-gray-100 text-gray-800"
                        })()}
                      >
                        {track.status}
                      </Badge>
                      <OrderActionButtons
                        orderId={track.orderId}
                        size="sm"
                        status={track.status}
                        onCancelOrder={handleCancelOrder}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />
              <p className="text-xs text-muted-foreground">
                Driver shares live location via WhatsApp. Only recent deliveries
                and active shipments shown.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent className="space-y-6" value="place-order">
          <OrderPlacement />
        </TabsContent>
      </Tabs>
    </div>
  )
}
