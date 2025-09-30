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
