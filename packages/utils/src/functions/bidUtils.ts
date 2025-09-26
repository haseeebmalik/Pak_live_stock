import { BidStatus as PrismaBidStatus } from "@package/db"

import type { Bid as PrismaBid } from "@package/db"

/**
 * Utility functions for bid-related operations
 */

/**
 * Check if a bid is active (pending and not expired)
 * @param bid - The bid object to check
 * @returns true if the bid is active, false otherwise
 */
export function isBidActive(bid: PrismaBid): boolean {
  if (bid.status !== PrismaBidStatus.BID_PENDING) {
    return false
  }

  const now = new Date()
  const expiresAt = new Date(bid.expiresAt)

  return expiresAt.getTime() > now.getTime()
}

/**
 * Get the number of active bids from a list of bids
 * @param bids - Array of bid objects
 * @returns number of active bids
 */
export function getActiveBidsCount(bids: PrismaBid[]): number {
  return bids.filter(isBidActive).length
}

/**
 * Get the number of pending bids from a list of bids
 * @param bids - Array of bid objects
 * @returns number of pending bids
 */
export function getPendingBidsCount(bids: PrismaBid[]): number {
  return bids.filter((bid) => bid.status === PrismaBidStatus.BID_PENDING).length
}

/**
 * Check if there are any active bids in a list
 * @param bids - Array of bid objects
 * @returns true if there are any active bids, false otherwise
 */
export function hasActiveBids(bids: PrismaBid[]): boolean {
  return getActiveBidsCount(bids) > 0
}

/**
 * Get time remaining until bid expires (in milliseconds)
 * @param bid - The bid object
 * @returns time remaining in milliseconds, or 0 if expired
 */
export function getBidTimeRemaining(bid: PrismaBid): number {
  const now = new Date()
  const expiresAt = new Date(bid.expiresAt)
  const remaining = expiresAt.getTime() - now.getTime()
  return Math.max(0, remaining)
}

/**
 * Format time remaining in a human-readable format
 * @param bid - The bid object
 * @returns formatted time string (e.g., "45 minutes", "2 hours", "Expired")
 */
export function formatBidTimeRemaining(bid: PrismaBid): string {
  const remaining = getBidTimeRemaining(bid)

  if (remaining === 0) {
    return "Expired"
  }

  const minutes = Math.floor(remaining / (1000 * 60))
  const hours = Math.floor(minutes / 60)

  if (hours > 0) {
    return `${hours} hour${hours > 1 ? "s" : ""}`
  } else {
    return `${minutes} minute${minutes > 1 ? "s" : ""}`
  }
}
