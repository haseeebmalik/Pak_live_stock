/**
 * ID formatting utility functions
 * Formats IDs to show first 6 and last 6 characters with stars in between
 * Example: "clx1234567890abcdef" -> "clx123************cdef"
 */

/**
 * Formats an ID to show first 6 and last 6 characters with stars in between
 * This helps avoid UI issues with long IDs while still showing enough info for identification
 * @param id - The ID to format
 * @returns Formatted ID string (e.g., "clx123************cdef")
 */
export function formatId(id: string | null | undefined): string {
  if (!id || typeof id !== "string") {
    return ""
  }

  // If ID is 12 characters or less, return as-is (no need to mask)
  if (id.length <= 12) {
    return id
  }

  // Get first 6 and last 6 characters
  const first6 = id.substring(0, 6)
  const last6 = id.substring(id.length - 6)

  // Calculate how many stars to use (minimum 4 stars for readability)
  const middleLength = id.length - 12
  const stars = "*".repeat(Math.max(4, middleLength))

  return `${first6}${stars}${last6}`
}
