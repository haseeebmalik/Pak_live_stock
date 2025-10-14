"use client"

import { DollarSign } from "lucide-react"

export function EarningsCard({ earnings }: { earnings: string }): JSX.Element {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl sm:p-5">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/80 via-green-50/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-emerald-100/20 to-green-100/30" />

      <div className="relative z-10">
        <div className="mb-3 flex items-center space-x-2">
          <div className="rounded-xl bg-emerald-500/10 p-2 backdrop-blur-sm">
            <DollarSign className="size-4 text-emerald-600" />
          </div>
          <span className="text-xs font-semibold text-emerald-700 sm:text-sm">
            Total Earnings
          </span>
        </div>
        <div className="mb-1 text-lg font-bold text-gray-900 sm:text-xl lg:text-2xl">
          {earnings}
        </div>
        <div className="text-xs font-medium text-emerald-600/70">Lifetime</div>
      </div>
    </div>
  )
}
