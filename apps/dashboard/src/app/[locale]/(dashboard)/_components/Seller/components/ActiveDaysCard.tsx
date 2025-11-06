"use client"

import { Calendar } from "lucide-react"

export function ActiveDaysCard({
  days,
  loading = false,
}: {
  days: number
  loading?: boolean
}): JSX.Element {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl sm:p-5">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/80 via-indigo-50/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-blue-100/20 to-indigo-100/30" />

      <div className="relative z-10">
        <div className="mb-3 flex items-center space-x-2">
          <div className="rounded-xl bg-blue-500/10 p-2 backdrop-blur-sm">
            <Calendar className="size-4 text-blue-600" />
          </div>
          <span className="text-xs font-semibold text-blue-700 sm:text-sm">
            Active Days
          </span>
        </div>
        <div className="mb-1 text-lg font-bold text-gray-900 sm:text-xl lg:text-2xl">
          {loading ? (
            <span className="inline-block size-5 animate-spin rounded-full border-2 border-blue-400 border-t-transparent align-middle" />
          ) : (
            `${days} days`
          )}
        </div>
        <div className="text-xs font-medium text-blue-600/70">
          Since account creation
        </div>
      </div>
    </div>
  )
}
