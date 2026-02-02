/* eslint-disable import/order, sort-imports */
"use client"

import { useTranslation } from "react-i18next"
import { DollarSign } from "lucide-react"

export function EarningsCard({
  earnings,
  loading = false,
}: {
  earnings: string
  loading?: boolean
}): JSX.Element {
  const { t } = useTranslation("dashboard")
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl sm:p-5">
      <div className="absolute inset-0 bg-gradient-to-br from-orange-100/95 via-orange-50/90 to-orange-50/85" />
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-orange-50/60 to-orange-100/50" />

      <div className="relative z-10">
        <div className="mb-3 flex items-center space-x-2">
          <div className="rounded-xl bg-orange-500/20 p-2 backdrop-blur-sm">
            <DollarSign className="size-4 text-orange-700" />
          </div>
          <span className="text-xs font-semibold text-orange-800 sm:text-sm">
            {t("sellerAnalytics.totalEarnings")}
          </span>
        </div>
        <div className="mb-1 text-lg font-bold text-gray-900 sm:text-xl lg:text-2xl">
          {loading ? (
            <span className="inline-block size-5 animate-spin rounded-full border-2 border-orange-500 border-t-transparent align-middle" />
          ) : (
            earnings
          )}
        </div>
        <div className="text-xs font-medium text-orange-800/90">
          {t("sellerAnalytics.lifetime")}
        </div>
      </div>
    </div>
  )
}
