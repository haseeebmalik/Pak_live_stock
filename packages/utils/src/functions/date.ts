import {
  eachDayOfInterval,
  endOfDay,
  format,
  formatDistanceToNowStrict,
  startOfDay,
  subDays,
} from "date-fns"

export type DateRange = {
  from: Date | undefined
  to?: Date | undefined
}

export function formatDateToMonthDayYear(date: Date) {
  return format(date, "MMM do, yyyy")
}

export function convertDateToFullYear(date: Date) {
  return format(date, "yyyy-MM-dd")
}

export function timeFromNow(date: Date) {
  return formatDistanceToNowStrict(date, { addSuffix: true })
}

/**
 * Format a timestamp into a compact, human-readable relative time.
 * Rules:
 * - < 60 seconds: "Just now"
 * - 1-59 minutes: "1 min ago", "2 mins ago"
 * - 1-23 hours:   "1 hr ago", "2 hrs ago"
 * - 1-29 days:    "1 day ago", "2 days ago" ... "29 days ago"
 * - 30+ days:     falls back to provided fallback or days (e.g., "30 days ago")
 * If showOnlyDays is true, minutes/hours collapse to "0 days ago" until 24h.
 */
export function formatRelativeCompact(
  input: Date | string | number,
  options?: { showOnlyDays?: boolean; fallback?: string }
): string {
  try {
    const date = input instanceof Date ? input : new Date(input)
    if (isNaN(date.getTime())) return options?.fallback ?? ""

    const now = new Date()
    const diffMs = now.getTime() - date.getTime()

    // Future safety: treat future as just now
    if (diffMs <= 0) return "Just now"

    const seconds = Math.floor(diffMs / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (options?.showOnlyDays) {
      // Collapse to days only
      const safeDays = Math.max(0, days)
      return safeDays === 1 ? "1 day ago" : `${safeDays} days ago`
    }

    if (seconds < 60) return "Just now"
    if (minutes < 60) return minutes === 1 ? "1 min ago" : `${minutes} mins ago`
    if (hours < 24) return hours === 1 ? "1 hr ago" : `${hours} hrs ago`
    if (days < 30) return days === 1 ? "1 day ago" : `${days} days ago`

    // 30+ days: prefer days to avoid absolute dates per requirement
    return `${days} days ago`
  } catch {
    return options?.fallback ?? ""
  }
}

export function subtractDays(amountDaysToSubtract: number) {
  return subDays(new Date(), amountDaysToSubtract)
}

export function getAllDaysBetweenTwoDates(fromDate: Date, toDate: Date) {
  return eachDayOfInterval({
    start: startOfDay(fromDate),
    end: endOfDay(toDate),
  })
}
