"use client"

import { useEffect } from "react"

import { getAndClearOrderAction } from "@/lib/marketing-auth"

/**
 * Component that clears any pending order action from localStorage
 * Should be placed on target pages (negotiation, order details) to ensure
 * localStorage is cleared even if user reaches the page directly
 *
 * This is a safety measure to prevent stale data from remaining in localStorage
 */
export function ClearPendingAction() {
  useEffect(() => {
    // Clear any pending action when user reaches the target page
    // This ensures localStorage is cleaned up even if user navigated directly
    getAndClearOrderAction()
  }, [])

  // This component doesn't render anything visible
  return null
}
