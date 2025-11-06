"use client"

import { Badge } from "@package/ui/badge"

import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"

export function SellerHeader({
  badge,
  levelName,
  createdAt,
  formattedSellerLevel,
  loading = false,
}: {
  badge: string
  levelName: string
  createdAt: string
  formattedSellerLevel: string
  loading?: boolean
}): JSX.Element {
  return (
    <div className="relative overflow-hidden bg-orange-600 p-6">
      <div className="relative z-10">
        <div className="flex items-center justify-between text-white">
          <div className="flex items-center space-x-3">
            <div className="rounded-2xl bg-white/20 p-3 backdrop-blur-sm">
              <span className="text-xl sm:text-2xl">
                {loading ? (
                  <span className="inline-block size-5 animate-spin rounded-full border-2 border-white/70 border-t-transparent align-middle" />
                ) : (
                  badge
                )}
              </span>
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight sm:text-2xl lg:text-3xl">
                {loading ? "" : levelName}
              </h2>
              <p className="text-xs font-medium text-orange-100 sm:text-sm">
                {loading ? "" : `Since ${formatDateConsistent(createdAt)}`}
              </p>
            </div>
          </div>
          <Badge
            className="border-white/30 bg-white/20 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/30 sm:text-sm"
            variant="outline"
          >
            {loading ? (
              <span className="inline-block size-4 animate-spin rounded-full border-2 border-white/70 border-t-transparent align-middle" />
            ) : (
              formattedSellerLevel
            )}
          </Badge>
        </div>
      </div>
    </div>
  )
}
