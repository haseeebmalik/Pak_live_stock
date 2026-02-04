/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order */
"use client"

import { useCallback } from "react"
import { usePathname } from "next/navigation"

import { redirectToOrderSignin } from "@/lib/auth"
import { getLocaleFromPath } from "@/lib/locale"

/**
 * Order actions hook following the same pattern as existing marketing site buttons.
 * Uses the current URL locale so the dashboard opens in the same language.
 */
export function useOrderActions() {
  const pathname = usePathname()
  const locale = getLocaleFromPath(pathname ?? "")

  const handlePostOffer = useCallback(
    (orderId: string) => {
      redirectToOrderSignin(orderId, "offer", locale)
    },
    [locale]
  )

  const handleViewDetails = useCallback(
    (orderId: string) => {
      redirectToOrderSignin(orderId, "details", locale)
    },
    [locale]
  )

  return {
    handlePostOffer,
    handleViewDetails,
  }
}
