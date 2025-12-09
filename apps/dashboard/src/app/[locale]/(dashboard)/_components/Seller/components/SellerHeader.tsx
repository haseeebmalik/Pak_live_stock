"use client"

import { Badge } from "@package/ui/badge"
import { Loader2, User } from "lucide-react"

import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"

export function SellerHeader({
  createdAt,
  sellerName,
  sellerRating,
  sellerReviewCount,
  loading = false,
}: {
  createdAt: string
  sellerName: string
  sellerRating: number | null
  sellerReviewCount: number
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
          {/* Mobile Layout: Centered vertically */}
          <div className="flex flex-col items-center space-y-3 text-center text-white sm:hidden">
            {/* User icon */}
            <div className="flex size-12 items-center justify-center rounded-2xl bg-white/10 p-3">
              <User className="size-6 text-white" />
            </div>
            {/* Name, badge, rating, and date stacked and centered */}
            <div className="flex flex-col items-center space-y-2">
              <h2 className="text-lg font-bold tracking-tight">{sellerName}</h2>
              {/* Badge below name, above rating */}
              <Badge
                className="border-white/20 bg-white px-2 py-0.5 text-xs font-semibold text-orange-600 hover:bg-orange-50"
                variant="outline"
              >
                Seller
              </Badge>
              {/* Rating below badge, above date */}
              {sellerReviewCount > 0 ? (
                <div className="flex shrink-0 items-center gap-1 whitespace-nowrap px-2 py-0.5">
                  <span className="text-sm font-semibold text-white">⭐</span>
                  <span className="text-sm font-semibold text-white">
                    {typeof sellerRating === "number" ? sellerRating : "-"}
                  </span>
                  <span className="text-xs font-semibold text-white">
                    ({sellerReviewCount})
                  </span>
                </div>
              ) : (
                <div className="flex shrink-0 items-center gap-1 whitespace-nowrap px-2 py-0.5">
                  <span className="text-sm font-semibold text-orange-100">
                    ⭐
                  </span>
                  <span className="text-xs font-semibold tracking-normal text-orange-100">
                    No reviews yet
                  </span>
                </div>
              )}
              <p className="text-xs font-medium text-orange-100">
                Since {formatDateConsistent(createdAt)}
              </p>
            </div>
          </div>

          {/* Desktop Layout: Side by side */}
          <div className="hidden items-center justify-between text-white sm:flex">
            <div className="flex items-center space-x-3">
              {/* Replaced emoji badge with clear icon for better mobile visibility */}
              <div className="flex size-12 items-center justify-center rounded-2xl bg-white/10 p-3 sm:size-14">
                <User className="size-6 text-white sm:size-7" />
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight sm:text-2xl lg:text-3xl">
                  {sellerName}
                </h2>
                <p className="text-xs font-medium text-orange-100 sm:text-sm">
                  Since {formatDateConsistent(createdAt)}
                </p>
              </div>
            </div>
            {/* Seller badge and rating on the right side */}
            <div className="flex items-center gap-3">
              {/* Rating badge */}
              {sellerReviewCount > 0 ? (
                <div className="flex shrink-0 items-center gap-1 whitespace-nowrap px-2.5 py-1 text-xs font-semibold text-white sm:text-sm">
                  <span>⭐</span>
                  <span>
                    {typeof sellerRating === "number" ? sellerRating : "-"}
                  </span>
                  <span className="text-[10px] sm:text-xs">
                    ({sellerReviewCount})
                  </span>
                </div>
              ) : (
                <div className="flex shrink-0 items-center gap-1 whitespace-nowrap px-2.5 py-1 text-xs font-semibold text-orange-100 sm:text-sm">
                  <span>⭐</span>
                  <span>No reviews yet</span>
                </div>
              )}
              {/* Seller badge */}
              <Badge
                className="border-white/20 bg-white px-3 py-1.5 text-xs font-semibold text-orange-600 hover:bg-orange-50 sm:text-sm"
                variant="outline"
              >
                Seller
              </Badge>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
