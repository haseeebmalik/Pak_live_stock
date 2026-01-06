/**
 * Currency utility functions for SafePay integration
 * Maps country codes to currency codes based on user's country code
 */

/**
 * Maps country phone code to currency code
 * Currently only Pakistan is supported, but this can be extended for other countries
 * @param countryCode - Country phone code from user table (e.g., "+92")
 * @returns Currency code (e.g., "PKR")
 */
export function getCurrencyFromCountryCode(
  countryCode: string | null | undefined
): string {
  if (!countryCode) {
    return "PKR" // Default to PKR for Pakistan
  }

  // Map country codes to currencies
  // Currently only Pakistan is supported, but this can be extended
  const countryToCurrency: Record<string, string> = {
    "+92": "PKR", // Pakistan (currently the only supported country)
    // Future countries can be added here:
    // "+1": "USD", // USA/Canada
    // "+44": "GBP", // United Kingdom
    // "+971": "AED", // UAE
    // etc.
  }

  return countryToCurrency[countryCode] || "PKR" // Default to PKR (Pakistan)
}

/**
 * Validates if a currency code is supported
 * @param currency - Currency code to validate
 * @returns true if currency is valid
 */
export function isValidCurrency(currency: string): boolean {
  const supportedCurrencies = [
    "PKR", // Pakistani Rupee
    "USD", // US Dollar
    "EUR", // Euro
    "GBP", // British Pound
    "AED", // UAE Dirham
    "SAR", // Saudi Riyal
    "INR", // Indian Rupee
    "AUD", // Australian Dollar
    "CAD", // Canadian Dollar
    "JPY", // Japanese Yen
    "CNY", // Chinese Yuan
    "KRW", // South Korean Won
  ]

  return supportedCurrencies.includes(currency.toUpperCase())
}

/**
 * Gets currency for a user based on their country code from the user table
 * Currently only Pakistan is supported, so this will return PKR
 * Falls back to PKR if country code is not available or not supported
 * @param userCountryCode - User's country code from database (User.countryCode)
 * @param defaultCurrency - Default currency to use if country code is not found (default: "PKR")
 * @returns Currency code (currently always "PKR" for Pakistan)
 */
export function getUserCurrency(
  userCountryCode: string | null | undefined,
  defaultCurrency: string = "PKR"
): string {
  if (!userCountryCode) {
    return defaultCurrency // Default to PKR for Pakistan
  }

  const currency = getCurrencyFromCountryCode(userCountryCode)
  return isValidCurrency(currency) ? currency : defaultCurrency
}

/**
 * Converts amount from main currency unit to smallest currency unit
 * SafePay API requires amounts in smallest currency unit (e.g., paisa for PKR, cents for USD)
 * @param amount - Amount in main currency unit (e.g., 100.50 PKR)
 * @param currency - Currency code (e.g., "PKR", "USD")
 * @returns Amount in smallest currency unit (e.g., 10050 paisa for 100.50 PKR)
 */
export function convertToSmallestCurrencyUnit(
  amount: number,
  currency: string
): number {
  const currencyUpper = currency.toUpperCase()

  // Currencies that don't have subdivisions (like JPY)
  const noSubdivisionCurrencies = ["JPY", "KRW", "VND"]

  if (noSubdivisionCurrencies.includes(currencyUpper)) {
    return Math.round(amount)
  }

  // Most currencies have 100 subdivisions (cents, paisa, etc.)
  // PKR: 1 rupee = 100 paisa
  // USD: 1 dollar = 100 cents
  // EUR: 1 euro = 100 cents
  // etc.
  return Math.round(amount * 100)
}
