"use client"

import { Badge } from "@package/ui/badge"
import { Loader2, User } from "lucide-react"

import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"

export function SellerHeader({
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
      {loading ? (
        <div className="relative z-10 flex items-center justify-center text-white">
          <Loader2 className="size-8 animate-spin text-white sm:size-10" />
        </div>
      ) : (
        <div className="relative z-10">
          <div className="flex items-center justify-between text-white">
            <div className="flex items-center space-x-3">
              {/* Replaced emoji badge with clear icon for better mobile visibility */}
              <div className="flex size-12 items-center justify-center rounded-2xl bg-white/10 p-3 sm:size-14">
                <User className="size-6 text-white sm:size-7" />
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight sm:text-2xl lg:text-3xl">
                  {levelName}
                </h2>
                <p className="text-xs font-medium text-orange-100 sm:text-sm">
                  Since {formatDateConsistent(createdAt)}
                </p>
              </div>
            </div>
            {/* Changed from glassy background to solid white for better visibility */}
            <Badge
              className="border-white/20 bg-white px-3 py-1.5 text-xs font-semibold text-orange-600 hover:bg-orange-50 sm:text-sm"
              variant="outline"
            >
              {formattedSellerLevel}
            </Badge>
          </div>
        </div>
      )}
    </div>
  )
}
