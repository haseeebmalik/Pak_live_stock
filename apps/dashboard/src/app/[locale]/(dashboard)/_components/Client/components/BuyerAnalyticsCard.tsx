"use client"

import { Card, CardContent } from "@package/ui/card"
import { CheckCircle, Loader2, ShoppingBag } from "lucide-react"

import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils"

interface BuyerAnalytics {
  userId: string
  createdAt: string
  totalOrdersCompleted: number
  completedContracts: number
}

interface BuyerAnalyticsCardProps {
  metrics?: BuyerAnalytics
  isLoading?: boolean
}

// Loading spinner component for numbers
function LoadingSpinner() {
  return <Loader2 className="size-6 animate-spin text-orange-500" />
}

// Extracted components to reduce JSX depth

function CompletedOrdersCard({
  completedOrders,
  isLoading,
}: {
  completedOrders?: number
  isLoading?: boolean
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl sm:p-5">
      {/* Telenor-style background wash */}
      <div className="absolute inset-0 bg-orange-50/80" />
      <div className="absolute inset-0 bg-orange-100/20" />

      <div className="relative z-10">
        <div className="mb-3 flex items-center space-x-2">
          <div className="rounded-xl bg-orange-500/10 p-2 backdrop-blur-sm">
            <CheckCircle className="size-4 text-orange-600" />
          </div>
          <span className="text-xs font-semibold text-orange-700 sm:text-sm">
            Orders Completed
          </span>
        </div>
        <div className="mb-1 flex items-center justify-center text-lg font-bold text-gray-900 sm:text-xl lg:text-2xl">
          {isLoading ? <LoadingSpinner /> : completedOrders}
        </div>
        <div className="text-xs font-medium text-orange-600/70">
          Successfully Delivered
        </div>
      </div>
    </div>
  )
}

function CompletedContractsCard({
  completedContracts,
  isLoading,
}: {
  completedContracts?: number
  isLoading?: boolean
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl sm:p-5">
      {/* Telenor-style background wash */}
      <div className="absolute inset-0 bg-orange-50/80" />
      <div className="absolute inset-0 bg-orange-100/20" />

      <div className="relative z-10">
        <div className="mb-3 flex items-center space-x-2">
          <div className="rounded-xl bg-orange-500/10 p-2 backdrop-blur-sm">
            <CheckCircle className="size-4 text-orange-600" />
          </div>
          <span className="text-xs font-semibold text-orange-700 sm:text-sm">
            Contracts Completed
          </span>
        </div>
        <div className="mb-1 flex items-center justify-center text-lg font-bold text-gray-900 sm:text-xl lg:text-2xl">
          {isLoading ? <LoadingSpinner /> : completedContracts}
        </div>
        <div className="text-xs font-medium text-orange-600/70">
          Successfully Fulfilled
        </div>
      </div>
    </div>
  )
}

export function BuyerAnalyticsCard({
  metrics,
  isLoading = false,
}: BuyerAnalyticsCardProps): JSX.Element {
  return (
    <div className="w-full">
      <Card className="overflow-hidden rounded-2xl border-0 shadow-xl">
        {/* Header with straight bottom (no curve) */}
        <div className="relative overflow-hidden bg-orange-600 p-6">
          <div className="relative z-10 flex items-center justify-between text-white">
            <div className="flex items-center space-x-3">
              <div className="rounded-2xl bg-white/20 p-3 backdrop-blur-sm">
                <ShoppingBag className="size-6 text-white sm:size-7" />
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight sm:text-2xl lg:text-3xl">
                  Buyer Dashboard
                </h2>
                <p className="flex items-center text-xs font-medium text-orange-100 sm:text-sm">
                  Member since{" "}
                  {isLoading ? (
                    <Loader2 className="ml-1 size-3 animate-spin text-orange-200" />
                  ) : (
                    formatDateConsistent(metrics?.createdAt || "")
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Card body below header */}
        <CardContent className="bg-white p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Completed Orders - Modern Card */}
            <CompletedOrdersCard
              completedOrders={metrics?.totalOrdersCompleted}
              isLoading={isLoading}
            />

            {/* Completed Contracts - Modern Card */}
            <CompletedContractsCard
              completedContracts={metrics?.completedContracts}
              isLoading={isLoading}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
