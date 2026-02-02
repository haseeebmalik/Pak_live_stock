/* eslint-disable import/order, sort-imports */
"use client"

import { useTranslation } from "react-i18next"
import { Gift } from "lucide-react"

import { useAuth } from "@/hooks/useAuth"

export function FreeOrdersBadge() {
  const { t } = useTranslation("orderCreate")
  const { user, userQuery } = useAuth()

  // Only show for buyers (CLIENT role) with free orders remaining
  const freeOrdersRemaining = userQuery.data?.freeOrdersRemaining ?? 0
  const isBuyer = user?.role === "CLIENT"

  if (!isBuyer || freeOrdersRemaining <= 0) {
    return null
  }

  return (
    <div className="flex items-center gap-2 rounded-xl border-2 border-white/60 bg-white px-3 py-2 shadow-2xl transition-all hover:scale-[1.02] hover:shadow-3xl sm:gap-2.5 sm:px-3.5 sm:py-2.5 lg:gap-3 lg:px-4 lg:py-3">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg sm:size-9 lg:size-10">
        <Gift className="size-4 text-white drop-shadow-sm sm:size-4.5 lg:size-5" />
      </div>
      <div className="flex flex-col leading-tight">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-emerald-800 sm:text-[10px]">
          {t("freeOrdersBadge.label")}
        </span>
        <span className="text-base font-black text-black sm:text-lg lg:text-xl">
          {freeOrdersRemaining} {t("freeOrdersBadge.left")}
        </span>
      </div>
    </div>
  )
}
