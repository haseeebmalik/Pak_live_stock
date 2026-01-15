import {
  CHICKEN_WEIGHT_RANGE_LABELS,
  EGG_CATEGORIES,
  EGG_SIZES,
  type EggCategory,
  type EggSize,
  FARM_PRODUCT_TYPES,
  type FarmProductType,
  getEggSubtypesFor,
  getSubtypesFor,
} from "@package/utils"

import type { OrderListItem, QuantityDTO } from "./types"

export function parseQuantity(q: QuantityDTO): OrderListItem["quantity"] {
  if (typeof q === "object" && q && "unit" in q && "value" in q) return q
  const num = Number(q)
  return { unit: "KG", value: isNaN(num) ? 0 : num }
}

export function parseWeightRange(
  r: string
): { min: number; max: number } | undefined {
  if (!r) return undefined
  const m = r.match(/([0-9]+(?:\.[0-9]+)?)\s*-\s*([0-9]+(?:\.[0-9]+)?)/)
  if (m) {
    const min = Number(m[1])
    const max = Number(m[2])
    if (!isNaN(min) && !isNaN(max)) return { min, max }
  }
  return undefined
}

export const formatQuantity = (q: OrderListItem["quantity"]) => {
  const value = new Intl.NumberFormat("en-US").format(q.value)
  if (q.unit === "KG") return `${value} kg`
  if (q.unit === "DOZEN") return `${value} dozen`
  return `${value} liters`
}

export const isContractOrder = (o: OrderListItem) =>
  o.isRecurringOrder || !!o.contractId

// Month abbreviations for date formatting
const MONTH_ABBREVIATIONS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const

export const formatDate = (date: Date) => {
  const day = date.getUTCDate()
  const month = MONTH_ABBREVIATIONS[date.getUTCMonth()]
  const year = date.getUTCFullYear()
  return `${day} ${month}, ${year}`
}

export const formatTime = (time: string) => {
  if (!time) return ""
  const m = time.match(/^\s*(\d{1,2}):(\d{2})(AM|PM)\s*$/i)
  if (m) return `${Number(m[1])}:${m[2]}${m[3].toUpperCase()}`
  const m24 = time.match(/^\s*(\d{1,2}):(\d{2})\s*$/)
  if (m24) {
    const hour = Number(m24[1])
    const minutes = m24[2]
    const ampm = hour >= 12 ? "PM" : "AM"
    const displayHour = hour % 12 || 12
    return `${displayHour}:${minutes}${ampm}`
  }
  return time
}

export const formatPeriod = (o: OrderListItem) => {
  if (isContractOrder(o)) {
    const startDate = new Date(o.deliveryDate)
    const endDate = new Date(o.deliveryDate)
    endDate.setUTCDate(endDate.getUTCDate() + 30)
    return `${formatDate(startDate)} - ${formatDate(endDate)}`
  }
  const dt = new Date(o.deliveryDate)
  return formatDate(dt)
}

export const formatTimeSlot = (o: OrderListItem) => {
  const startTime = formatTime(o.deliveryTimeSlot.startTime)
  const endTime = formatTime(o.deliveryTimeSlot.endTime)
  //   const tz = o.deliveryTimeSlot.timezone ? ` ${o.deliveryTimeSlot.timezone}` : ""
  return `${startTime}-${endTime}`
}

export const formatQuantityWithFrequency = (o: OrderListItem) => {
  const qty = formatQuantity(o.quantity)
  return isContractOrder(o) ? `${qty} / order` : qty
}

export const getProductTitle = (o: OrderListItem) => {
  if (o.productType === "CHICKEN") {
    return `Chicken${o.productSubType ? ` • ${o.productSubType}` : ""}`
  }
  if (o.productType === "EGG") {
    return `Eggs${o.productSubType ? ` • ${o.productSubType}` : ""}`
  }
  return `Milk${o.productSubType ? ` • ${o.productSubType}` : ""}`
}

export const formatLocationName = (name: string | undefined): string => {
  if (!name) return ""
  // Convert to lowercase first, then capitalize first letter of each word
  // Handles hyphenated names like "KHYBER-PAKHTUNKHWA" -> "Khyber-pakhtunkhwa"
  // and simple names like "PUNJAB" -> "Punjab", "LAHORE" -> "Lahore"
  return name.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())
}

export {
  FARM_PRODUCT_TYPES,
  EGG_CATEGORIES,
  EGG_SIZES,
  CHICKEN_WEIGHT_RANGE_LABELS,
  getEggSubtypesFor,
  getSubtypesFor,
}
export type { EggCategory, EggSize, FarmProductType }
