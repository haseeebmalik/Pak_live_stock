"use client"

import { Badge } from "@package/ui/badge"

import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"

export function SellerHeader({
  badge,
  levelName,
  createdAt,
  formattedSellerLevel,
}: {
  badge: string
  levelName: string
  createdAt: string
  formattedSellerLevel: string
}): JSX.Element {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 p-6">
      <div className="relative z-10">
        <div className="flex items-center justify-between text-white">
          <div className="flex items-center space-x-3">
            <div className="rounded-2xl bg-white/20 p-3 backdrop-blur-sm">
              <span className="text-xl sm:text-2xl">{badge}</span>
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight sm:text-2xl lg:text-3xl">
                {levelName}
              </h2>
              <p className="text-xs font-medium text-blue-100 sm:text-sm">
                Since {formatDateConsistent(createdAt)}
              </p>
            </div>
          </div>
          <Badge
            className="border-white/30 bg-white/20 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/30 sm:text-sm"
            variant="outline"
          >
            {formattedSellerLevel}
          </Badge>
        </div>
      </div>
    </div>
  )
}
