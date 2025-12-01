/**
 * Utility function to convert 24-hour time format to 12-hour format with AM/PM
 * Example: "08:00" -> "08:00AM", "14:30" -> "02:30PM"
 */
export function convertTo12HourFormat(time24: string): string {
  if (!time24) return time24

  // Check if already in 12-hour format (contains AM/PM)
  if (
    time24.toUpperCase().includes("AM") ||
    time24.toUpperCase().includes("PM")
  ) {
    return time24
  }

  // Parse 24-hour format (e.g., "08:00" or "14:30")
  const match = time24.match(/^(\d{1,2}):(\d{2})$/)
  if (!match) {
    // If format doesn't match, return as-is
    return time24
  }

  const hours = parseInt(match[1] || "0", 10)
  const minutes = match[2] || "00"

  // Convert to 12-hour format
  const ampm = hours >= 12 ? "PM" : "AM"
  const displayHours = hours % 12 || 12
  const paddedHours = String(displayHours).padStart(2, "0")

  return `${paddedHours}:${minutes}${ampm}`
}
