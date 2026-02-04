/* eslint-disable  import/order, @typescript-eslint/no-unnecessary-condition*/
"use client"

import { useTranslation } from "react-i18next"
import { Badge } from "@package/ui/badge"
import { Loader2, User } from "lucide-react"

import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"
import { SellerRatingDisplay } from "../../shared/SellerRatingDisplay"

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
  const { t } = useTranslation("dashboard")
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
                {t("sellerAnalytics.seller")}
              </Badge>
              {/* Rating below badge, above date */}
              <SellerRatingDisplay
                noReviewsYetLabel={t("sellerAnalytics.noReviewsYet")}
                rating={sellerRating}
                reviewCount={sellerReviewCount}
                size="md"
                variant="white"
              />
              <p className="text-xs font-medium text-orange-100">
                {t("sellerAnalytics.since", {
                  date: formatDateConsistent(createdAt),
                })}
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
                  {t("sellerAnalytics.since", {
                    date: formatDateConsistent(createdAt),
                  })}
                </p>
              </div>
            </div>
            {/* Seller badge and rating on the right side */}
            <div className="flex items-center gap-3">
              {/* Rating badge */}
              <SellerRatingDisplay
                noReviewsYetLabel={t("sellerAnalytics.noReviewsYet")}
                rating={sellerRating}
                reviewCount={sellerReviewCount}
                size="md"
                variant="white"
              />
              {/* Seller badge */}
              <Badge
                className="border-white/20 bg-white px-3 py-1.5 text-xs font-semibold text-orange-600 hover:bg-orange-50 sm:text-sm"
                variant="outline"
              >
                {t("sellerAnalytics.seller")}
              </Badge>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
