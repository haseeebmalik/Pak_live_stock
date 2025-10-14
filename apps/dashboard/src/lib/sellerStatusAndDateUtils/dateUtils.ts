/**
 * Date and Time Formatting Utilities for Seller Dashboard
 * Provides consistent date/time formatting across seller components
 */

// ============================================
// DATE FORMATTING UTILITIES
// ============================================

// Removed unused: formatDate, formatTime, formatDateTime, formatDateTimeShort

// ============================================
// RELATIVE TIME UTILITIES
// ============================================

// Removed unused: getTimeAgo

// Removed unused: getTimeRemaining

// ============================================
// DELIVERY DATE UTILITIES
// ============================================

export function formatDeliveryDate(dateString: string): {
  date: string
  time: string
  dayLabel: string
  isToday: boolean
  isTomorrow: boolean
} {
  const date = new Date(dateString)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000)
  const deliveryDay = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  )

  const isToday = deliveryDay.getTime() === today.getTime()
  const isTomorrow = deliveryDay.getTime() === tomorrow.getTime()

  let dayLabel = ""
  if (isToday) dayLabel = "Today"
  else if (isTomorrow) dayLabel = "Tomorrow"
  else dayLabel = date.toLocaleDateString("en-US", { weekday: "long" })

  return {
    date: formatDateConsistent(dateString),
    time: formatTimeConsistent(dateString),
    dayLabel,
    isToday,
    isTomorrow,
  }
}

export function formatTimeSlot(timeSlot: {
  startTime: string
  endTime: string
  timezone?: string
}): string {
  const { startTime, endTime, timezone = "PKT" } = timeSlot

  // Convert 24-hour format to 12-hour format with AM/PM
  const formatTimeWithAmPm = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number)
    const ampm = hours >= 12 ? "PM" : "AM"
    const displayHours = hours % 12 || 12
    return `${displayHours}:${minutes.toString().padStart(2, "0")} ${ampm}`
  }

  return `${formatTimeWithAmPm(startTime)} - ${formatTimeWithAmPm(endTime)} ${timezone}`
}

// ============================================
// BID TIMING UTILITIES
// ============================================

// Removed unused: formatBidTimestamp

// ============================================
// CURRENCY FORMATTING
// ============================================

export function formatCurrency(amount: number): string {
  return `PKR ${amount.toLocaleString()}`
}

// ============================================
// CONSISTENT DATE/TIME FORMATTING (dd/mm/yyyy format)
// ============================================

/**
 * Format date and time in dd/mm/yyyy h:mm AM/PM PKT format
 * This matches the buyer side format for consistency
 */
export function formatDateTimeConsistent(dateString: string): string {
  const date = new Date(dateString)

  if (isNaN(date.getTime())) return "Invalid Date"

  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const year = date.getFullYear()

  let hours = date.getHours()
  const minutes = String(date.getMinutes()).padStart(2, "0")
  const ampm = hours >= 12 ? "PM" : "AM"
  hours = hours % 12
  hours = hours ? hours : 12 // 0 should be 12

  return `${day}/${month}/${year} ${hours}:${minutes} ${ampm} PKT`
}

/**
 * Format date only in dd/mm/yyyy format
 */
export function formatDateConsistent(dateString: string): string {
  const date = new Date(dateString)

  if (isNaN(date.getTime())) return "Invalid Date"

  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const year = date.getFullYear()

  return `${day}/${month}/${year}`
}

/**
 * Format date in dd/M/yyyy (no leading zero on month), e.g., 14/2/1997
 */
export function formatDateDmy(dateString: string): string {
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return "Invalid Date"
  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1) // no padStart
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

/**
 * Format a contract period string (e.g., "2025-10-08 → 2026-01-06") into dd/M/yyyy → dd/M/yyyy
 */
export function formatPeriodDmy(periodText?: string): string | undefined {
  if (!periodText) return periodText
  const arrow = periodText.includes("→") ? "→" : "-"
  const parts = periodText.split(arrow)
  if (parts.length !== 2) return periodText
  const start = parts[0].trim()
  const end = parts[1].trim()
  const startFormatted = formatDateDmy(start)
  const endFormatted = formatDateDmy(end)
  if (startFormatted === "Invalid Date" || endFormatted === "Invalid Date") {
    return periodText
  }
  return `${startFormatted} → ${endFormatted}`
}

/**
 * Format time only in h:mm AM/PM PKT format
 */
export function formatTimeConsistent(dateString: string): string {
  const date = new Date(dateString)

  if (isNaN(date.getTime())) return "Invalid Time"

  let hours = date.getHours()
  const minutes = String(date.getMinutes()).padStart(2, "0")
  const ampm = hours >= 12 ? "PM" : "AM"
  hours = hours % 12
  hours = hours ? hours : 12 // 0 should be 12

  return `${hours}:${minutes} ${ampm} PKT`
}

// Removed unused: formatCurrencyShort

// ============================================
// SELLER BID EXPIRATION BANNER UTILITIES
// ============================================

/**
 * Get expiration banner text for seller bids
 * Shows notification about bid expiration and order removal
 */
export function getSellerBidExpirationBannerText(
  isExpired: boolean,
  expiresAt?: string
): {
  label: string
  timeText: string
} {
  if (!expiresAt) {
    return {
      label: isExpired ? "Bid expired" : "Bid expires",
      timeText: "N/A",
    }
  }

  const timeText = formatDateTimeConsistent(expiresAt)

  if (isExpired) {
    return {
      label: "⚠️ Bid expired - Order will be removed from your list",
      timeText: "",
    }
  }

  return {
    label: "⏰ Bid expires if not accepted by buyer before",
    timeText,
  }
}

/**
 * Get expiration banner configuration for seller bids
 * Similar to buyer-side implementation but with seller-specific messaging
 */
export function getSellerBidExpirationBanner(expiresAt?: string): {
  show: boolean
  isExpired: boolean
  bannerClass: string
  label: string
  expiresAt?: string
} | null {
  if (!expiresAt) {
    return null
  }

  const now = new Date()
  const bidExpiry = new Date(expiresAt)
  const isExpired = now >= bidExpiry

  const bannerText = getSellerBidExpirationBannerText(isExpired, expiresAt)

  return {
    show: true,
    isExpired,
    bannerClass: isExpired
      ? "border-red-200 bg-red-50 text-red-700"
      : "border-orange-200 bg-orange-50 text-orange-700",
    label: `${bannerText.label} ${bannerText.timeText}`.trim(),
    expiresAt,
  }
}
