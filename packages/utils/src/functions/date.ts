import { format, formatDistanceToNowStrict } from "date-fns"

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
