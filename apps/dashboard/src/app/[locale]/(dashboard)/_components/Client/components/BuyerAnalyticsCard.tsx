"use client"

import { Card, CardContent } from "@package/ui/card"
import { CheckCircle } from "lucide-react"

import type { BuyerMetrics } from "@/lib/mock/buyerData"

import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils"

interface BuyerAnalyticsCardProps {
  metrics: BuyerMetrics
}

// Extracted components to reduce JSX depth

function CompletedOrdersCard({ completedOrders }: { completedOrders: number }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl sm:p-5">
      {/* Telenor-style background wash */}
      <div className="absolute inset-0 bg-gradient-to-br from-green-50/80 via-emerald-50/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-green-100/20 to-emerald-100/30" />

      <div className="relative z-10">
        <div className="mb-3 flex items-center space-x-2">
          <div className="rounded-xl bg-green-500/10 p-2 backdrop-blur-sm">
            <CheckCircle className="size-4 text-green-600" />
          </div>
          <span className="text-xs font-semibold text-green-700 sm:text-sm">
            Orders Completed
          </span>
        </div>
        <div className="mb-1 text-lg font-bold text-gray-900 sm:text-xl lg:text-2xl">
          {completedOrders}
        </div>
        <div className="text-xs font-medium text-green-600/70">
          Successfully Delivered
        </div>
      </div>
    </div>
  )
}

function CompletedContractsCard({
  completedContracts,
}: {
  completedContracts: number
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl sm:p-5">
      {/* Telenor-style background wash */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/80 via-blue-50/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-indigo-100/20 to-blue-100/30" />

      <div className="relative z-10">
        <div className="mb-3 flex items-center space-x-2">
          <div className="rounded-xl bg-indigo-500/10 p-2 backdrop-blur-sm">
            <CheckCircle className="size-4 text-indigo-600" />
          </div>
          <span className="text-xs font-semibold text-indigo-700 sm:text-sm">
            Contracts Completed
          </span>
        </div>
        <div className="mb-1 text-lg font-bold text-gray-900 sm:text-xl lg:text-2xl">
          {completedContracts}
        </div>
        <div className="text-xs font-medium text-indigo-600/70">
          Successfully Fulfilled
        </div>
      </div>
    </div>
  )
}

export function BuyerAnalyticsCard({
  metrics,
}: BuyerAnalyticsCardProps): JSX.Element {
  const { createdAt, totalOrdersCompleted, completedContracts } = metrics

  return (
    <div className="w-full">
      <Card className="overflow-hidden rounded-2xl border-0 shadow-xl">
        {/* Header with straight bottom (no curve) */}
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 p-6">
          <div className="relative z-10 flex items-center justify-between text-white">
            <div className="flex items-center space-x-3">
              <div className="rounded-2xl bg-white/20 p-3 backdrop-blur-sm">
                <span className="text-xl sm:text-2xl">🛒</span>
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight sm:text-2xl lg:text-3xl">
                  Buyer Dashboard
                </h2>
                <p className="text-xs font-medium text-blue-100 sm:text-sm">
                  Member since {formatDateConsistent(createdAt)}
                </p>
              </div>
            </div>
            {/* <Badge
              className="border-white/30 bg-white/20 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/30 sm:text-sm"
              variant="outline"
            >
              {completionRate}% Success Rate
            </Badge> */}
          </div>
        </div>

        {/* Card body below header */}
        <CardContent className="bg-white p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Completed Orders - Modern Card */}
            <CompletedOrdersCard completedOrders={totalOrdersCompleted} />

            {/* Completed Contracts - Modern Card */}
            <CompletedContractsCard completedContracts={completedContracts} />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
