import { differenceInCalendarDays } from "date-fns"

/**
 * Compute flock age in days using calendar days (same logic as flock list).
 * Age = days since placement + age of chicks at placement.
 * Use this in both flock list and flock detail so the number is consistent.
 */
export function flockAgeDays(
  placedAt: Date | string,
  initialAgeDays: number
): number {
  const placed = typeof placedAt === "string" ? new Date(placedAt) : placedAt
  const today = new Date()
  return initialAgeDays + differenceInCalendarDays(today, placed)
}
