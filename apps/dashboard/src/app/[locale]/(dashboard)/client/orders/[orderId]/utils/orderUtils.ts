import type { $Enums } from "@package/db"

type OrderStatus = $Enums.OrderStatus

export function formatDate(iso?: string): string {
  if (!iso) return "Not specified"
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      year: "numeric",
      month: "long",
      day: "2-digit",
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export function formatCurrency(amount: number | string): string {
  const numeric =
    typeof amount === "number"
      ? amount
      : Number(String(amount).replace(/[^0-9.-]/g, ""))
  if (!Number.isFinite(numeric)) return String(amount)
  const integer = Math.round(numeric)
  const withCommas = integer.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")
  return `PKR ${withCommas}`
}

export function parseQuantity(quantity: string): {
  value: number
  unit: string
} {
  const match = quantity.match(/([0-9.,]+)\s*(.*)/)
  if (!match) return { value: 0, unit: "" }
  const value = Number(match[1].replace(/,/g, "")) || 0
  const unit = (match[2] || "").trim()
  return { value, unit }
}

export function computePricePerUnit(
  quantity: string,
  totalAmount: string,
  explicitPricePerUnit?: number
): { label: string; value?: number } {
  const { value: qtyValue, unit } = parseQuantity(quantity)

  if (explicitPricePerUnit && Number.isFinite(explicitPricePerUnit)) {
    return { label: unit, value: explicitPricePerUnit }
  }

  const total = Number(String(totalAmount).replace(/[^0-9.-]/g, ""))
  if (qtyValue > 0 && Number.isFinite(total)) {
    return { label: unit, value: Math.round(total / qtyValue) }
  }

  return { label: unit, value: undefined }
}

export function getStatusBadgeClass(status: OrderStatus): string {
  const styles: Record<string, string> = {
    PENDING: "bg-gray-100 text-gray-800",
    EXPIRED: "bg-orange-100 text-orange-800",
    CONFIRMED: "bg-green-100 text-green-800",
    DISPATCHED: "bg-indigo-100 text-indigo-800",
    ARRIVED: "bg-purple-100 text-purple-800",
    DELIVERED: "bg-green-100 text-green-800",
    CANCELLED: "bg-red-100 text-red-800",
    REVIEWED: "bg-green-100 text-green-800",
  }
  return styles[status] || styles.PENDING
}
