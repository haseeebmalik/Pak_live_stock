"use client"

import { useMemo } from "react"

export function useTimeSlotValidation(
  deliveryTimeStart: string,
  deliveryTimeEnd: string
) {
  const isTimeSlotValid = useMemo(() => {
    if (!deliveryTimeStart || !deliveryTimeEnd) return false

    // Parse time strings (handle both HH:MM and HH:MM:SS formats)
    const parseTime = (timeStr: string) => {
      const parts = timeStr.split(":")
      const hours = parseInt(parts[0], 10)
      const minutes = parseInt(parts[1], 10)
      return hours * 60 + minutes
    }

    const startMinutes = parseTime(deliveryTimeStart)
    const endMinutes = parseTime(deliveryTimeEnd)

    // Calculate difference in minutes
    let diffInMinutes = endMinutes - startMinutes

    // Handle case where end time is next day (crossing midnight)
    if (diffInMinutes <= 0) {
      diffInMinutes += 24 * 60 // Add 24 hours in minutes
    }

    // Must be at least 2 hours (120 minutes) and not the same time
    return diffInMinutes >= 120 && startMinutes !== endMinutes
  }, [deliveryTimeStart, deliveryTimeEnd])

  return { isTimeSlotValid }
}
