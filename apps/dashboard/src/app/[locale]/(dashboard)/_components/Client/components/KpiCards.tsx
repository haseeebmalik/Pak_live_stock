"use client"

import type { ComponentType } from "react"
import { useMemo } from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { AlertTriangle, Package } from "lucide-react"

import { getAllContracts, getBidsForContract } from "@/lib/mock/contracts"
import { getAllOrders, getBidsForOrder } from "@/lib/mock/orders"

interface KpiCard {
  title: string
  value: string
  sub?: string
  status?: "urgent" | "warning" | "success" | "info"
  icon?: ComponentType<{ className?: string }>
}

export function KpiCards() {
  const kpiCards: KpiCard[] = useMemo(() => {
    const now = new Date()

    // Get centralized mock data
    const allOrders = getAllOrders()
    const allContracts = getAllContracts()

    // Helper function to compute active bids count for an order
    const getActiveBidsCount = (
      orderId: string,
      orderExpiresAtIso?: string
    ) => {
      try {
        const bids = getBidsForOrder(orderId)
        const nowTime = Date.now()

        // Check if the order itself has expired
        const orderExpired = orderExpiresAtIso
          ? new Date(orderExpiresAtIso).getTime() <= nowTime
          : false

        if (orderExpired) return 0

        return bids.filter((b) => {
          const isPending = b.status === "BID_PENDING"
          const created = new Date(b.createdAt).getTime()
          const expires = new Date(b.expiresAt).getTime()
          const hasValidWindow = created < expires && nowTime < expires
          return isPending && hasValidWindow
        }).length
      } catch {
        return 0
      }
    }

    // 1) Pending orders: status=PENDING, not expired, and isRecurringOrder=false (independent orders only)
    const pendingOrders = allOrders.filter(
      (o) =>
        o.status === "ORDER_PENDING" &&
        o.expiresAtIso &&
        new Date(o.expiresAtIso).getTime() > now.getTime() &&
        !o.isRecurringOrder // Only independent orders, not contract-generated ones
    )

    const activeBidsOnPending = pendingOrders.filter(
      (o) => getActiveBidsCount(o.id, o.expiresAtIso) > 0
    )

    // 2) Orders in progress: status=CONFIRMED/DISPATCHED/ARRIVED, both recurring and independent orders
    // Includes all orders (isRecurringOrder = true OR false) that are actively being processed
    const ordersInProgress = allOrders.filter(
      (o) =>
        o.status === "ORDER_CONFIRMED" ||
        o.status === "ORDER_DISPATCHED" ||
        o.status === "ORDER_ARRIVED"
    )

    // 3) Pending contracts: status=PENDING and not expired (confirmation window still open)
    const pendingContracts = allContracts.filter(
      (c) =>
        c.status === "CONTRACT_PENDING" &&
        c.expiresAtIso &&
        new Date(c.expiresAtIso).getTime() > now.getTime()
    )

    // Helper to compute active bids for a contract with real-time window checks
    const getActiveContractBidsCount = (
      contractId: string,
      contractExpiresAtIso?: string
    ) => {
      try {
        const bids = getBidsForContract(contractId)
        const nowTime = Date.now()
        const contractExpired = contractExpiresAtIso
          ? new Date(contractExpiresAtIso).getTime() <= nowTime
          : false
        if (contractExpired) return 0
        return bids.filter((b) => {
          const isPending = b.status === "CONTRACT_BID_PENDING"
          const created = new Date(b.createdAt).getTime()
          const expires = new Date(b.expiresAt).getTime()
          const hasValidWindow = created < expires && nowTime < expires
          return isPending && hasValidWindow
        }).length
      } catch {
        return 0
      }
    }

    const activeBidsOnContracts = pendingContracts.filter(
      (c) => getActiveContractBidsCount(c.id, c.expiresAtIso) > 0
    )

    const cards: KpiCard[] = [
      {
        title: "Pending Orders",
        value: String(pendingOrders.length),
        sub: (() => {
          if (pendingOrders.length === 0) return "No pending orders"
          if (activeBidsOnPending.length > 0)
            return `${activeBidsOnPending.length} with active bids`
          return "No active bids"
        })(),
        status: (() => {
          if (pendingOrders.length === 0) return "info"
          return activeBidsOnPending.length > 0 ? "warning" : "info"
        })(),
        icon: AlertTriangle,
      },
      {
        title: "Orders In Progress",
        value: String(ordersInProgress.length),
        sub:
          ordersInProgress.length === 0
            ? "No orders in progress"
            : "Confirmed & not yet delivered",
        status: ordersInProgress.length > 0 ? "success" : "info",
        icon: Package,
      },
      {
        title: "Pending Contracts",
        value: String(pendingContracts.length),
        sub: (() => {
          if (pendingContracts.length === 0) return "No pending contracts"
          if (activeBidsOnContracts.length > 0)
            return `${activeBidsOnContracts.length} with active bids`
          return "No active bids"
        })(),
        status: (() => {
          if (pendingContracts.length === 0) return "info"
          return activeBidsOnContracts.length > 0 ? "warning" : "info"
        })(),
        icon: AlertTriangle,
      },
    ]

    return cards
  }, [])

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
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      {kpiCards.map((kpi) => {
        const IconComponent = kpi.icon
        return (
          <Card
            key={kpi.title}
            className={`${getCardStyling(kpi.status)} transition-all duration-200 hover:shadow-md`}
          >
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center text-sm font-medium text-muted-foreground">
                {IconComponent && <IconComponent className="mr-2 size-4" />}
                {kpi.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-1">
                <p
                  className={`text-3xl font-bold ${getValueColor(kpi.status)}`}
                >
                  {kpi.value}
                </p>
                {kpi.sub && (
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {kpi.sub}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        )
      })}
    </section>
  )
}
