"use client"

import { Calendar } from "lucide-react"

import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"

export function NextAnalysisCard({
  evaluationDate,
  daysLeft,
  loading = false,
}: {
  evaluationDate: string
  daysLeft: number
  loading?: boolean
}): JSX.Element {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl sm:p-5">
      <div className="absolute inset-0 bg-gradient-to-br from-amber-100/95 via-amber-50/90 to-amber-50/85" />
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-amber-50/60 to-amber-100/50" />

      <div className="relative z-10">
        <div className="mb-3 flex items-center space-x-2">
          <div className="rounded-xl bg-amber-500/20 p-2 backdrop-blur-sm">
            <Calendar className="size-4 text-amber-700" />
          </div>
          <span className="text-xs font-semibold text-amber-800 sm:text-sm">
            Next Level Analysis
          </span>
        </div>
        <div className="mb-1 text-lg font-bold text-gray-900 sm:text-xl lg:text-2xl">
          {loading ? (
            <span className="inline-block size-5 animate-spin rounded-full border-2 border-amber-500 border-t-transparent align-middle" />
          ) : (
            formatDateConsistent(evaluationDate)
          )}
        </div>
        <div className="text-xs font-medium text-amber-800/90">
          {loading ? "" : `${daysLeft} days left`}
        </div>
      </div>
    </div>
  )
}
