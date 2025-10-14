"use client"

import { FileText } from "lucide-react"

export function ContractsCard({
  contracts,
}: {
  contracts: number
}): JSX.Element {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl sm:p-5">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-50/80 via-violet-50/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-purple-100/20 to-violet-100/30" />

      <div className="relative z-10">
        <div className="mb-3 flex items-center space-x-2">
          <div className="rounded-xl bg-purple-500/10 p-2 backdrop-blur-sm">
            <FileText className="size-4 text-purple-600" />
          </div>
          <span className="text-xs font-semibold text-purple-700 sm:text-sm">
            Total Contracts
          </span>
        </div>
        <div className="mb-1 text-lg font-bold text-gray-900 sm:text-xl lg:text-2xl">
          {contracts}
        </div>
        <div className="text-xs font-medium text-purple-600/70">Completed</div>
      </div>
    </div>
  )
}
