/**
 * Quantity parsing utilities
 */

/**
 * Parse a quantity string into value and unit
 * @param quantity - The quantity string (e.g., "100 liters", "50 kg")
 * @returns Object with numeric value and unit string
 */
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
