"use client"

import { FileText } from "lucide-react"

export function ContractsCard({
  contracts,
  loading = false,
}: {
  contracts: number
  loading?: boolean
}): JSX.Element {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl sm:p-5">
      <div className="absolute inset-0 bg-gradient-to-br from-orange-50/80 via-red-50/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-orange-100/20 to-red-100/30" />

      <div className="relative z-10">
        <div className="mb-3 flex items-center space-x-2">
          <div className="rounded-xl bg-orange-500/10 p-2 backdrop-blur-sm">
            <FileText className="size-4 text-orange-600" />
          </div>
          <span className="text-xs font-semibold text-orange-700 sm:text-sm">
            Total Contracts
          </span>
        </div>
        <div className="mb-1 text-lg font-bold text-gray-900 sm:text-xl lg:text-2xl">
          {loading ? (
            <span className="inline-block size-5 animate-spin rounded-full border-2 border-orange-400 border-t-transparent align-middle" />
          ) : (
            contracts
          )}
        </div>
        <div className="text-xs font-medium text-orange-600/70">Completed</div>
      </div>
    </div>
  )
}
