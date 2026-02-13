import { differenceInCalendarDays } from "date-fns"

/**
 * Compute flock age in days using calendar days (same logic as flock list).
 * "initialAgeDays" is the age the user entered as "chicks age today" when creating
 * the flock. We count from the flock creation date (ageAsOfDate) so that age
 * stays correct regardless of placement date — e.g. 5 days today → 5, then 6, 7...
 * Age = initialAgeDays + days since ageAsOfDate (use flock.createdAt as ageAsOfDate).
 */
export function flockAgeDays(
  ageAsOfDate: Date | string,
  initialAgeDays: number
): number {
  const asOf =
    typeof ageAsOfDate === "string" ? new Date(ageAsOfDate) : ageAsOfDate
  const today = new Date()
  return initialAgeDays + differenceInCalendarDays(today, asOf)
}
