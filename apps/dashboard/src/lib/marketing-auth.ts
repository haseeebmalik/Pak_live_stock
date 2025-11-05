/**
 * Marketing site redirect utilities for dashboard app
 * Handles localStorage management for order actions from marketing site
 */

/**
 * Get and clear stored order action from localStorage
 * This is called after successful authentication to redirect to the intended page
 */
export function getAndClearOrderAction(): {
  orderId: string
  action: "bid" | "details"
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
