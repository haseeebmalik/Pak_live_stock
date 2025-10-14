/**
 * Currency formatting utilities
 */

/**
 * Format a number or string amount as PKR currency
 * @param amount - The amount to format (number or string)
 * @returns Formatted currency string with PKR prefix and comma separators
 */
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

/**
 * Format a string amount as PKR currency, ensuring PKR prefix is present
 * @param amount - The amount string to format
 * @returns Formatted currency string with PKR prefix
 */
export function formatSellerCurrency(amount: string): string {
  return amount.startsWith("PKR") ? amount : `PKR ${amount}`
}

/**
 * Format a number or string amount as compact PKR currency using K/M units
 * - Keeps two decimal places for compact forms
 * - Falls back to formatCurrency for values < 1,000
 */
export function formatCurrencyCompact(amount: number | string): string {
  const numeric =
    typeof amount === "number"
      ? amount
      : Number(String(amount).replace(/[^0-9.-]/g, ""))

  if (!Number.isFinite(numeric)) return String(amount)

  const abs = Math.abs(numeric)
  const decimals = 2
  if (abs >= 1_000_000) {
    const value = numeric / 1_000_000
    return `PKR ${value.toFixed(decimals)}M`
  }
  if (abs >= 1_000) {
    const value = numeric / 1_000
    return `PKR ${value.toFixed(decimals)}K`
  }
  return formatCurrency(numeric)
}
