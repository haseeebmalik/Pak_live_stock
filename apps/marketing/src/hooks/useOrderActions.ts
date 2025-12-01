"use client"

import { useCallback } from "react"

import { redirectToOrderSignin } from "@/lib/auth"

/**
 * Order actions hook following the same pattern as existing marketing site buttons
 * No authentication checks on marketing site - let dashboard middleware handle it
 * Uses URL parameters instead of localStorage for better browser compatibility
 */
export function useOrderActions() {
  const handlePostOffer = useCallback((orderId: string) => {
    // Redirect to dashboard signin page with orderId and action in URL
    // Pattern: /signIn/orderId/[orderId]/offer
    // Dashboard public page will handle storing in localStorage and auth redirects
    redirectToOrderSignin(orderId, "offer")
  }, [])

  const handleViewDetails = useCallback((orderId: string) => {
    // Redirect to dashboard signin page with orderId and action in URL
    // Pattern: /signIn/orderId/[orderId]/details
    // Dashboard public page will handle storing in localStorage and auth redirects
    redirectToOrderSignin(orderId, "details")
  }, [])

  return {
    handlePostOffer,
    handleViewDetails,
  }
}
