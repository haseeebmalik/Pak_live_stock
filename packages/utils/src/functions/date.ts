import { format, formatDistanceToNowStrict, subDays } from "date-fns"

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

export function subtractDays(days: number, fromDate: Date = new Date()) {
  return subDays(fromDate, days)
}

export function getAllDaysBetweenTwoDates(from: Date, to: Date): Date[] {
  const start = new Date(from)
  const end = new Date(to)

  // Normalize to UTC midnight to avoid DST/timezone drift when iterating days
  const current = new Date(
    Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate())
  )
  const endUtc = new Date(
    Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate())
  )

  const days: Date[] = []
  while (current.getTime() <= endUtc.getTime()) {
    days.push(new Date(current))
    current.setUTCDate(current.getUTCDate() + 1)
  }
  return days
}

/**
 * Calculate expiration date as the next calendar day at midnight UTC
 * This is globally scalable - works for any timezone without hardcoding offsets
 *
 * The expiration date represents the next calendar day. When displayed in different
 * timezones, the exact time will vary, but the date will always be correct.
 *
 * @param date - The base date (should be normalized to midnight UTC representing a calendar date)
 * @returns The next calendar day at midnight UTC
 *
 * @example
 * // Delivery date: Jan 22 00:00:00 UTC (represents Jan 22 calendar date)
 * // Expiration: Jan 23 00:00:00 UTC (represents Jan 23 calendar date)
 * // When displayed:
 * //   - In UTC: Jan 23 00:00:00
 * //   - In PKT (UTC+5): Jan 23 05:00:00 (date is correct, time varies by timezone)
 * //   - In EST (UTC-5): Jan 22 19:00:00 (date is correct, time varies by timezone)
 */
export function calculateExpirationDate(date: Date): Date {
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate() + 1, // Next calendar day
      0,
      0,
      0,
      0
    )
  )
}
