/**
 * Marketing site redirect utilities for dashboard app
 * Handles localStorage management for order actions and parentRef from marketing site
 */

const PARENT_REF_STORAGE_KEY = "parentRef"

/**
 * Get stored order action from localStorage without clearing it
 * Useful for checking pending actions before redirecting
 */
export function getOrderAction(): {
  orderId: string
  action: "offer" | "details"
} | null {
  if (typeof window === "undefined") return null

  try {
    const stored = localStorage.getItem("pak-livestock-pending-action")
    if (!stored) return null

    const actionData = JSON.parse(stored)

    // Check if action is not too old (24 hours)
    if (Date.now() - actionData.timestamp > 24 * 60 * 60 * 1000) {
      // Clear expired data
      localStorage.removeItem("pak-livestock-pending-action")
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
 * Get and clear stored order action from localStorage
 * This is called after successful authentication to redirect to the intended page
 */
export function getAndClearOrderAction(): {
  orderId: string
  action: "offer" | "details"
} | null {
  const action = getOrderAction()
  if (action) {
    // Clear the stored action after retrieving
    localStorage.removeItem("pak-livestock-pending-action")
  }
  return action
}

/**
 * Get redirect URL based on pending order action
 * Returns null if no pending action exists
 *
 * NOTE: This function does NOT clear the action from localStorage.
 * Use getAndClearOrderAction() if you need to clear it after redirecting.
 */
export function getOrderActionRedirectUrl(locale: string): string | null {
  const action = getOrderAction()
  if (!action) return null

  const { orderId, action: actionType } = action

  if (actionType === "offer") {
    return `/${locale}/seller/orders/${orderId}/negotiate`
  } else {
    // Default to order details (client view)
    return `/${locale}/client/orders/${orderId}`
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
