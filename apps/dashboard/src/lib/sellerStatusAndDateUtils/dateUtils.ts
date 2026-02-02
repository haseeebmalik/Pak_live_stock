/**
 * Date and Time Formatting Utilities for Seller Dashboard
 * Provides consistent date/time formatting across seller components
 */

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

// ============================================
// DATE FORMATTING UTILITIES
// ============================================
//
// Removed unused: formatDate, formatTime, formatDateTime, formatDateTimeShort

// ============================================
// RELATIVE TIME UTILITIES
// ============================================

// Seller-specific relative time formatter (mirrors buyer functionality)
export function formatRelativeTimeSeller(
  dateInput?: string | Date | null
): string {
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
  // timezone?: string
}): string {
  const { startTime, endTime } = timeSlot

  // Convert time to 12-hour format with AM/PM (handles both 24-hour and already formatted times)
  const formatTimeWithAmPm = (time: string) => {
    // Check if already in 12-hour format (contains AM/PM)
    if (
      time.toUpperCase().includes("AM") ||
      time.toUpperCase().includes("PM")
    ) {
      return time
    }

    // Parse 24-hour format (e.g., "08:00" or "14:30")
    const match = time.match(/^(\d{1,2}):(\d{2})$/)
    if (!match) {
      // If format doesn't match, return as-is
      return time
    }

    const hours = parseInt(match[1] || "0", 10)
    const minutes = match[2] || "00"
    const ampm = hours >= 12 ? "PM" : "AM"
    const displayHours = hours % 12 || 12
    const paddedHours = String(displayHours).padStart(2, "0")

    return `${paddedHours}:${minutes} ${ampm}`
  }

  return `${formatTimeWithAmPm(startTime)} - ${formatTimeWithAmPm(endTime)}`
}

// ============================================
// OFFER TIMING UTILITIES
// ============================================

// Removed unused: formatOfferTimestamp

// ============================================
// CURRENCY FORMATTING
// ============================================

export function formatCurrency(amount: number): string {
  return `PKR ${amount.toLocaleString()}`
}

// ============================================
// CONSISTENT DATE/TIME FORMATTING (21 Dec, 2026 format)
// ============================================

/**
 * Format date and time in 21 Dec, 2026 12:00 PM format
 * This matches the buyer side format for consistency
 */
export function formatDateTimeConsistent(dateString: string): string {
  const date = new Date(dateString)

  if (isNaN(date.getTime())) return "Invalid Date"

  // Format date in readable format: "21 Dec, 2026"
  const dateStr = formatDateReadable(date)

  let hours = date.getHours()
  const minutes = String(date.getMinutes()).padStart(2, "0")
  const ampm = hours >= 12 ? "PM" : "AM"
  hours = hours % 12
  hours = hours ? hours : 12 // 0 should be 12

  return `${dateStr} ${hours}:${minutes} ${ampm}`
}

/**
 * Format date and time using the given locale (e.g. "en", "ur").
 * Uses Intl so month and AM/PM follow the locale (e.g. Urdu "جنوری", "PM").
 */
export function formatDateTimeConsistentWithLocale(
  dateString: string,
  locale: string
): string {
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return "Invalid Date"
  const localeTag = locale === "ur" ? "ur-PK" : locale || "en"
  return date.toLocaleString(localeTag, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
}

/**
 * Format date only in 21 Dec, 2026 format
 */
export function formatDateConsistent(dateString: string): string {
  const date = new Date(dateString)

  if (isNaN(date.getTime())) return "Invalid Date"

  return formatDateReadable(date)
}

/**
 * Format date in 21 Dec, 2026 format (readable format)
 */
export function formatDateDmy(dateString: string): string {
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return "Invalid Date"
  return formatDateReadable(date)
}

/**
 * Format a contract period string (e.g., "2025-10-08 → 2026-01-06") into 21 Dec, 2026 → 21 Dec, 2026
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
 * Format time only in h:mm AM/PM format
 */
export function formatTimeConsistent(dateString: string): string {
  const date = new Date(dateString)

  if (isNaN(date.getTime())) return "Invalid Time"

  let hours = date.getHours()
  const minutes = String(date.getMinutes()).padStart(2, "0")
  const ampm = hours >= 12 ? "PM" : "AM"
  hours = hours % 12
  hours = hours ? hours : 12 // 0 should be 12

  return `${hours}:${minutes} ${ampm}`
}

// ============================================
// STRICT RELATIVE TIME (never absolute date)
// ============================================

/**
 * Always returns a relative string (never an absolute date), extending to months/years.
 * Examples: "Just now", "5 minutes ago", "3 hours ago", "12 days ago",
 * "2 months ago", "1 year ago".
 */
// Removed separate strict function; formatRelativeTimeSeller now always returns relative time (months/years included)

// Removed unused: formatCurrencyShort

// ============================================
// LOCATION FORMATTING UTILITIES
// ============================================

/**
 * Format location name (province, district, tehsil) to proper case
 * Converts "PUNJAB" to "Punjab", "LAHORE" to "Lahore", etc.
 * Handles multi-word names like "KHYBER PAKHTUNKHWA" to "Khyber Pakhtunkhwa"
 */
export function formatLocationName(location?: string | null): string {
  if (!location) return ""

  return location
    .split(/\s+/)
    .map((word) => {
      if (!word) return word
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    })
    .join(" ")
}

// ============================================
// SELLER OFFER EXPIRATION BANNER UTILITIES
// ============================================

/**
 * Get expiration banner text for seller offers
 * Shows notification about offer expiration and order removal
 */
export function getSellerOfferExpirationBannerText(
  isExpired: boolean,
  expiresAt?: string
): {
  label: string
  timeText: string
} {
  if (!expiresAt) {
    return {
      label: isExpired ? "Offer expired" : "Offer expires",
      timeText: "N/A",
    }
  }

  const timeText = formatDateTimeConsistent(expiresAt)

  if (isExpired) {
    return {
      label: "⚠️ Offer expired - Order will be removed from your list",
      timeText: "",
    }
  }

  return {
    label: "⏰ Offer expires if not accepted before",
    timeText,
  }
}

/**
 * Get expiration banner configuration for seller offers
 * Similar to buyer-side implementation but with seller-specific messaging
 */
export function getSellerOfferExpirationBanner(expiresAt?: string): {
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
  const offerExpiry = new Date(expiresAt)
  const isExpired = now >= offerExpiry

  const bannerText = getSellerOfferExpirationBannerText(isExpired, expiresAt)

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
