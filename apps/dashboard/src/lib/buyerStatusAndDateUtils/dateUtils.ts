/**
 * Date and Time Formatting Utilities for Buyer Dashboard
 * Provides consistent date/time formatting across buyer components
 */

// ============================================
// CONSISTENT DATE/TIME FORMATTING (dd/mm/yyyy format)
// ============================================

/**
 * Format date and time in dd/mm/yyyy h:mm AM/PM PKT format
 * This matches the seller side format for consistency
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

// ============================================
// CURRENCY FORMATTING
// ============================================

export function formatCurrency(amount: number): string {
  return `PKR ${amount.toLocaleString()}`
}
