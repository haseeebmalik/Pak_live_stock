/**
 * Date and Time Formatting Utilities for Buyer Dashboard
 * Provides consistent date/time formatting across buyer components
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
// CONSISTENT DATE/TIME FORMATTING (21 Dec, 2026 format)
// ============================================

/**
 * Format date and time in 21 Dec, 2026 12:00 PM format
 * This matches the seller side format for consistency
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
 * Format date only in 21 Dec, 2026 format
 */
export function formatDateConsistent(dateString: string): string {
  const date = new Date(dateString)

  if (isNaN(date.getTime())) return "Invalid Date"

  return formatDateReadable(date)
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
// CURRENCY FORMATTING
// ============================================

export function formatCurrency(amount: number): string {
  return `PKR ${amount.toLocaleString()}`
}
