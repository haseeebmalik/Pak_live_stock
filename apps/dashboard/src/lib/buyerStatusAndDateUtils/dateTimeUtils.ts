/* eslint-disable max-params */
// ======================================================
// CENTRALIZED TIME & DATE UTILITIES
// ======================================================

/**
 * Centralized time and date formatting utilities for consistent display
 * across all order and offer components. Follows the same pattern as status utilities.
 */

export interface TimeConfig {
  format: string
  timezone: string
}

// Month abbreviations for date formatting
const MONTH_ABBREVIATIONS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const

// Helper function to format date in "21 Dec, 2026" format
function formatDateReadable(date: Date): string {
  const day = date.getDate()
  const month = MONTH_ABBREVIATIONS[date.getMonth()]
  const year = date.getFullYear()
  return `${day} ${month}, ${year}`
}

// Time format configuration - consistent across the application
export const TIME_FORMAT_CONFIG = {
  // Primary format: 21 Dec, 2026 12:00 PM in user's local timezone
  DEFAULT: "d MMM, yyyy hh:mm a",
  DATE_ONLY: "d MMM, yyyy",
  TIME_ONLY: "hh:mm a",
  SHORT_DATE: "MMM dd",
  FULL_DATE: "MMMM dd, yyyy",
} as const

/**
 * Format a date/time string to the standard application format
 * Format: 21 Dec, 2026 12:00 PM (in user's local timezone)
 */
export function formatDateTime(dateInput?: string | Date | null): string {
  if (!dateInput) return "N/A"

  try {
    const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput
    if (isNaN(date.getTime())) return "Invalid Date"

    // Format date in readable format: "21 Dec, 2026"
    const dateStr = formatDateReadable(date)

    // Format time
    let hours = date.getHours()
    const minutes = String(date.getMinutes()).padStart(2, "0")
    const ampm = hours >= 12 ? "PM" : "AM"
    hours = hours % 12
    hours = hours ? hours : 12 // 0 should be 12

    return `${dateStr} ${hours}:${minutes} ${ampm}`
  } catch {
    return "Invalid Date"
  }
}

/**
 * Format date only (without time)
 * Format: 21 Dec, 2026
 */
export function formatDate(dateInput?: string | Date | null): string {
  if (!dateInput) return "N/A"

  try {
    const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput
    if (isNaN(date.getTime())) return "Invalid Date"

    return formatDateReadable(date)
  } catch {
    return "Invalid Date"
  }
}

/**
 * Format time only (without date)
 * Format: 12:00 PM
 */
export function formatTime(dateInput?: string | Date | null): string {
  if (!dateInput) return "N/A"

  try {
    const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput
    if (isNaN(date.getTime())) return "Invalid Time"

    let hours = date.getHours()
    const minutes = String(date.getMinutes()).padStart(2, "0")
    const ampm = hours >= 12 ? "PM" : "AM"
    hours = hours % 12
    hours = hours ? hours : 12 // 0 should be 12

    return `${hours}:${minutes} ${ampm}`
  } catch {
    return "Invalid Time"
  }
}

/**
 * Format relative time (e.g., "2 hours ago", "1 day ago")
 * Consistent with existing formatRelativeCompact but optimized for orders/offers
 */
export function formatRelativeTime(dateInput?: string | Date | null): string {
  if (!dateInput) return "N/A"

  try {
    const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput
    if (isNaN(date.getTime())) return "Invalid Date"

    const now = new Date()
    const diffMs = now.getTime() - date.getTime()

    // Future dates show as "Just now"
    if (diffMs <= 0) return "Just now"

    const seconds = Math.floor(diffMs / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)
    const months = Math.floor(days / 30)
    const years = Math.floor(days / 365)

    if (seconds < 60) return "Just now"
    if (minutes < 60)
      return minutes === 1 ? "1 minute ago" : `${minutes} minutes ago`
    if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`
    if (days < 30) return days === 1 ? "1 day ago" : `${days} days ago`
    if (years >= 1) return years === 1 ? "1 year ago" : `${years} years ago`
    return months === 1 ? "1 month ago" : `${months} months ago`
  } catch {
    return "Invalid Date"
  }
}

/**
 * Format time string (e.g., "08:00" -> "8:00 AM" or "08:00AM" -> "8:00 AM")
 * Handles both full datetime strings and time-only strings
 * Also handles times that already have AM/PM
 */
export function formatTimeString(timeStr?: string): string {
  if (!timeStr) return "N/A"

  try {
    // Check if already in 12-hour format (contains AM/PM)
    if (
      timeStr.toUpperCase().includes("AM") ||
      timeStr.toUpperCase().includes("PM")
    ) {
      // Normalize format: ensure space before AM/PM and proper formatting
      const normalized = timeStr.replace(
        /(\d{1,2}):(\d{2})\s*(AM|PM)/i,
        (_, h, m, period) => {
          const hours = parseInt(h, 10)
          const minutes = m.padStart(2, "0")
          const paddedHours = String(hours).padStart(2, "0")
          return `${paddedHours}:${minutes} ${period.toUpperCase()}`
        }
      )
      return normalized
    }

    // If it's just a time string like "08:00" or "14:30" (24-hour format)
    if (timeStr.match(/^\d{1,2}:\d{2}$/)) {
      const [hours, minutes] = timeStr.split(":").map(Number)
      const ampm = hours >= 12 ? "PM" : "AM"
      const displayHours = hours % 12 || 12
      return `${displayHours}:${minutes.toString().padStart(2, "0")} ${ampm}`
    }

    // If it's a full date/time string, use the regular formatTime function
    return formatTime(timeStr)
  } catch {
    return timeStr // Return original if parsing fails
  }
}

/**
 * Format time range (e.g., "08:00 AM–10:00 AM")
 */
export function formatTimeRange(
  startTime?: string,
  endTime?: string
  // _timezone?: string
): string {
  if (!startTime || !endTime) return "N/A"

  const formattedStart = formatTimeString(startTime)
  const formattedEnd = formatTimeString(endTime)
  // Remove timezone display since we're showing times in user's local timezone

  return `${formattedStart}–${formattedEnd}`
}

/**
 * Parse and format a period string like "YYYY-MM-DD → YYYY-MM-DD" to
 * "21 Dec, 2026 → 21 Dec, 2026". If input doesn't match the expected pattern,
 * return it unchanged.
 */
export function formatPeriodRangeString(period?: string): string {
  if (!period) return "N/A"
  try {
    const match = (period || "").match(
      /^(\d{4}-\d{2}-\d{2})\s*→\s*(\d{4}-\d{2}-\d{2})$/
    )
    if (!match) return period
    const [, start, end] = match
    return `${formatDate(start)} → ${formatDate(end)}`
  } catch {
    return period
  }
}

/**
 * Parse and format a time-slot string like "08:00 - 10:00" to a
 * standardized "08:00 AM–10:00 AM" using formatTimeRange. If input
 * doesn't match expected pattern, return it unchanged.
 */
export function formatTimeSlotString(timeSlot?: string): string {
  if (!timeSlot) return "N/A"
  try {
    const match = (timeSlot || "").match(
      /^(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})(?:\s+([A-Za-z+/_-]+))?$/
    )
    if (!match) return timeSlot
    const start = match[1]
    const end = match[2]
    return formatTimeRange(start, end)
  } catch {
    return timeSlot
  }
}

/**
 * Get time remaining until expiration
 * Returns human-readable string like "2 hours 30 minutes" or "Expired"
 */
export function getTimeRemaining(expiresAt?: string | Date | null): string {
  if (!expiresAt) return "N/A"

  try {
    const expiry =
      typeof expiresAt === "string" ? new Date(expiresAt) : expiresAt
    if (isNaN(expiry.getTime())) return "Invalid Date"

    const now = new Date()
    const diffMs = expiry.getTime() - now.getTime()

    if (diffMs <= 0) return "Expired"

    const minutes = Math.floor(diffMs / (1000 * 60))
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (days > 0) {
      const remainingHours = hours % 24
      if (remainingHours > 0) {
        return `${days} day${days > 1 ? "s" : ""} ${remainingHours} hour${remainingHours > 1 ? "s" : ""}`
      }
      return `${days} day${days > 1 ? "s" : ""}`
    }

    if (hours > 0) {
      const remainingMinutes = minutes % 60
      if (remainingMinutes > 0) {
        return `${hours} hour${hours > 1 ? "s" : ""} ${remainingMinutes} minute${remainingMinutes > 1 ? "s" : ""}`
      }
      return `${hours} hour${hours > 1 ? "s" : ""}`
    }

    return `${minutes} minute${minutes > 1 ? "s" : ""}`
  } catch {
    return "Invalid Date"
  }
}

/**
 * Check if a date is today
 */
export function isToday(dateInput?: string | Date | null): boolean {
  if (!dateInput) return false

  try {
    const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput
    if (isNaN(date.getTime())) return false

    const today = new Date()
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    )
  } catch {
    return false
  }
}

/**
 * Check if a date is yesterday
 */
export function isYesterday(dateInput?: string | Date | null): boolean {
  if (!dateInput) return false

  try {
    const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput
    if (isNaN(date.getTime())) return false

    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)

    return (
      date.getDate() === yesterday.getDate() &&
      date.getMonth() === yesterday.getMonth() &&
      date.getFullYear() === yesterday.getFullYear()
    )
  } catch {
    return false
  }
}

/**
 * Smart date formatter that shows relative time for recent dates
 * and absolute dates for older ones
 */
export function formatSmartDate(dateInput?: string | Date | null): string {
  if (!dateInput) return "N/A"

  try {
    const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput
    if (isNaN(date.getTime())) return "Invalid Date"

    if (isToday(date)) {
      return `Today at ${formatTime(date)}`
    }

    if (isYesterday(date)) {
      return `Yesterday at ${formatTime(date)}`
    }

    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    // Within a week, show relative
    if (days >= 0 && days < 7) {
      return formatRelativeTime(date)
    }

    // Older than a week, show absolute date
    return formatDateTime(date)
  } catch {
    return "Invalid Date"
  }
}

/**
 * Format delivery date and time slot for orders
 */
export function formatDeliverySchedule(
  deliveryDate?: string,
  timeSlot?: { startTime: string; endTime: string; timezone: string },
  options?: { includeTime?: boolean }
): string {
  if (!deliveryDate) return "N/A"

  const dateStr = formatDate(deliveryDate)

  const includeTime = options?.includeTime ?? true
  if (!includeTime || !timeSlot) return dateStr

  const timeRangeStr = formatTimeRange(
    timeSlot.startTime,
    timeSlot.endTime
    // timeSlot.timezone
  )

  return `${dateStr} • ${timeRangeStr}`
}

/**
 * Enhanced expiration banner text with centralized time formatting
 * Replaces the scattered expiration text logic
 */
export function getExpirationBannerText(
  isExpired: boolean,
  expiresAt?: string,
  entityType: "order" | "offer" = "order"
): {
  label: string
  timeText: string
} {
  if (!expiresAt) {
    return {
      label: isExpired ? `${entityType} expired` : `${entityType} expires`,
      timeText: "N/A",
    }
  }

  const timeText = formatDateTime(expiresAt)

  if (isExpired) {
    const expiredActionText =
      entityType === "order"
        ? "Order was not confirmed by"
        : "Offer was not accepted by"

    return {
      label: `Expired: ${expiredActionText} ${timeText}`,
      timeText: "",
    }
  }

  return {
    label: `Urgent: ${entityType === "order" ? "Order will expire if not confirmed by" : "Offer will expire if not accepted by"}`,
    timeText,
  }
}

// Export time format constants for consistent usage
export const TIME_FORMATS = TIME_FORMAT_CONFIG
