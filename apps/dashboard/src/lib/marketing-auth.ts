/**
 * Marketing site redirect utilities for dashboard app
 * Handles localStorage management for order actions and parentRef from marketing site
 */

const PARENT_REF_STORAGE_KEY = "parentRef"

/**
 * Get and clear stored order action from localStorage
 * This is called after successful authentication to redirect to the intended page
 */
export function getAndClearOrderAction(): {
  orderId: string
  action: "offer" | "details"
} | null {
  if (typeof window === "undefined") return null

  try {
    const stored = localStorage.getItem("pak-livestock-pending-action")
    if (!stored) return null

    const actionData = JSON.parse(stored)

    // Clear the stored action
    localStorage.removeItem("pak-livestock-pending-action")

    // Check if action is not too old (24 hours)
    if (Date.now() - actionData.timestamp > 24 * 60 * 60 * 1000) {
      return null
    }

    return {
      orderId: actionData.orderId,
      action: actionData.action,
    }
  } catch {
    // Clear invalid data
    localStorage.removeItem("pak-livestock-pending-action")
    return null
  }
}

/**
 * Store parentRef directly in localStorage
 * Uses last touch strategy - always overwrites with the latest referral code
 * Skips storage if the same ref code is already present (avoids unnecessary overwrite)
 */
export function storeParentRef(refCode: string): void {
  if (typeof window === "undefined" || !refCode) return

  try {
    // Check if parentRef already exists in localStorage
    const existingRef = localStorage.getItem(PARENT_REF_STORAGE_KEY)

    // If the same ref code is already stored, skip (avoid unnecessary overwrite)
    if (existingRef === refCode) {
      return
    }

    // Store the referral code (last touch strategy - always overwrite with latest)
    localStorage.setItem(PARENT_REF_STORAGE_KEY, refCode)
  } catch (error) {
    // Silently fail if localStorage is not available
    // console.error("Failed to store parentRef:", error)
  }
}

/**
 * Get parentRef from localStorage
 */
export function getParentRef(): string | null {
  if (typeof window === "undefined") return null
  try {
    return localStorage.getItem(PARENT_REF_STORAGE_KEY)
  } catch {
    return null
  }
}
