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

/**
 * Normalize quantity to proper units (dozen for eggs, kg for chicken, liter for milk)
 * @param productType - The product type (EGG, CHICKEN, MILK)
 * @param quantity - The quantity object with value and unit
 * @returns Normalized quantity object with proper units
 */
export function normalizeQuantityToProperUnits(
  productType: "EGG" | "CHICKEN" | "MILK",
  quantity: { value: number; unit: string }
): { value: number; unit: string } {
  // If already using proper units, return as is
  if (
    (productType === "EGG" && quantity.unit === "dozen") ||
    (productType === "CHICKEN" && quantity.unit === "kg") ||
    (productType === "MILK" && quantity.unit === "liter")
  ) {
    return quantity
  }

  // Convert individual counts to proper units
  if (productType === "EGG" && quantity.unit === "eggs") {
    return {
      value: Math.round((quantity.value / 12) * 100) / 100, // Round to 2 decimal places
      unit: "dozen",
    }
  }

  // For other product types, if using individual counts, convert to proper units
  if (productType === "CHICKEN" && quantity.unit === "pieces") {
    // Assuming average chicken weight of 2kg
    return {
      value: Math.round(quantity.value * 2 * 100) / 100,
      unit: "kg",
    }
  }

  if (productType === "MILK" && quantity.unit === "ml") {
    return {
      value: Math.round((quantity.value / 1000) * 100) / 100,
      unit: "liter",
    }
  }

  // If no conversion needed, return as is
  return quantity
}
