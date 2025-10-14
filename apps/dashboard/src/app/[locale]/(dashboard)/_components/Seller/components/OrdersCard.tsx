"use client"

import { Package } from "lucide-react"

export function OrdersCard({ orders }: { orders: number }): JSX.Element {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-lg transition-all duration-300 hover:shadow-xl sm:p-5">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/80 via-cyan-50/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-blue-100/20 to-cyan-100/30" />

      <div className="relative z-10">
        <div className="mb-3 flex items-center space-x-2">
          <div className="rounded-xl bg-blue-500/10 p-2 backdrop-blur-sm">
            <Package className="size-4 text-blue-600" />
          </div>
          <span className="text-xs font-semibold text-blue-700 sm:text-sm">
            Total Orders
          </span>
        </div>
        <div className="mb-1 text-lg font-bold text-gray-900 sm:text-xl lg:text-2xl">
          {orders}
        </div>
        <div className="text-xs font-medium text-blue-600/70">Completed</div>
      </div>
    </div>
  )
}
