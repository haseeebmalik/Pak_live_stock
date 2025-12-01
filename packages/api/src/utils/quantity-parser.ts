/**
 * Utility functions for parsing order quantities and validating farm capacity
 * Moved outside transaction to improve performance
 */

export function parseOrderQuantity(quantity: string | null): number {
  if (!quantity) return 0

  const qtyStr = String(quantity).trim()

  // Try parsing as JSON first (e.g., '{"value": 100, "unit": "kg"}')
  try {
    const quantityData = JSON.parse(qtyStr)
    if (
      typeof quantityData === "object" &&
      quantityData !== null &&
      "value" in quantityData
    ) {
      return Number(quantityData.value) || 0
    }
  } catch {
    // Not JSON, continue to parse as string
  }

  // If not JSON, parse as plain string (e.g., "100", "100 kg", "1,200 liters")
  if (qtyStr) {
    // Try to extract number from string
    // Pattern: number (with optional commas and decimals) followed by optional unit text
    const numberMatch = qtyStr.match(/^(\d+(?:[\d,]*\.?\d+)?)/)
    if (numberMatch && numberMatch[1]) {
      // Extract the numeric value only
      return parseFloat(numberMatch[1].replace(/,/g, "")) || 0
    } else {
      // Fallback: try parsing entire string as number
      const numValue = parseFloat(qtyStr.replace(/,/g, ""))
      if (!isNaN(numValue)) {
        return numValue
      }
    }
  }

  return 0
}

export function validateCapacity(
  farm: {
    capacityMode: string
    availableSellingCapacity: number
    availableDailyCapacity: number
    capacityUnit: string
  },
  orderQuantity: number
): void {
  if (farm.capacityMode === "ONE_TIME") {
    // For CHICKEN farms: check availableSellingCapacity
    const availableCapacity = farm.availableSellingCapacity || 0
    if (availableCapacity < orderQuantity) {
      throw new Error(
        `Insufficient capacity. Order requires ${orderQuantity.toLocaleString()} ${farm.capacityUnit}, but farm has ${availableCapacity.toLocaleString()} ${farm.capacityUnit}. Please increase your farm's selling capacity.`
      )
    }
  } else {
    // farm.capacityMode is "PER_DAY" (TypeScript exhaustively checks enum)
    // For EGG/MILK farms: check availableDailyCapacity
    const availableCapacity = farm.availableDailyCapacity || 0
    if (availableCapacity < orderQuantity) {
      throw new Error(
        `Insufficient capacity. Order requires ${orderQuantity.toLocaleString()} ${farm.capacityUnit}, but farm has ${availableCapacity.toLocaleString()} ${farm.capacityUnit}. Please increase your farm's daily available capacity.`
      )
    }
  }
}
