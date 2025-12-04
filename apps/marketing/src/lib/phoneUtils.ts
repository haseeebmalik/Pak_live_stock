/* eslint-disable @typescript-eslint/no-unnecessary-condition*/
import { countryCodes } from "./countryCodes"

// Country-specific phone number formatting rules
interface CountryPhoneRules {
  // Whether to remove leading zero when country code is present
  removeLeadingZero: boolean
  // Minimum length for local number (without country code)
  minLength: number
  // Maximum length for local number (without country code)
  maxLength: number
  // Whether to add leading zero for local format
  addLeadingZero: boolean
}

// Country-specific phone formatting rules
const countryPhoneRules: Record<string, CountryPhoneRules> = {
  // Pakistan: Remove leading 0 when +92 is present, add 0 for local format
  "+92": {
    removeLeadingZero: true,
    minLength: 10,
    maxLength: 10,
    addLeadingZero: true,
  },
  // US/Canada: No leading zero, just digits
  "+1": {
    removeLeadingZero: false,
    minLength: 10,
    maxLength: 10,
    addLeadingZero: false,
  },
  // UK: Remove leading 0 when +44 is present
  "+44": {
    removeLeadingZero: true,
    minLength: 10,
    maxLength: 11,
    addLeadingZero: true,
  },
  // Germany: Remove leading 0 when +49 is present
  "+49": {
    removeLeadingZero: true,
    minLength: 10,
    maxLength: 12,
    addLeadingZero: true,
  },
  // France: Remove leading 0 when +33 is present
  "+33": {
    removeLeadingZero: true,
    minLength: 9,
    maxLength: 9,
    addLeadingZero: true,
  },
  // India: Remove leading 0 when +91 is present
  "+91": {
    removeLeadingZero: true,
    minLength: 10,
    maxLength: 10,
    addLeadingZero: true,
  },
  // China: No leading zero
  "+86": {
    removeLeadingZero: false,
    minLength: 11,
    maxLength: 11,
    addLeadingZero: false,
  },
  // Default rules for other countries
  default: {
    removeLeadingZero: false,
    minLength: 7,
    maxLength: 15,
    addLeadingZero: false,
  },
}

/**
 * Format phone number for display based on country rules
 * @param countryCode - Country code (e.g., "+92")
 * @param phoneNumber - Raw phone number
 * @returns Formatted phone number for display
 */
export function formatPhoneForDisplay(
  countryCode: string,
  phoneNumber: string
): string {
  if (!phoneNumber) return ""

  // Only format for Pakistan, return as-is for other countries
  if (countryCode !== "+92") {
    // For other countries, just remove country code if present and return
    if (phoneNumber.startsWith(countryCode)) {
      return phoneNumber.replace(countryCode, "")
    }
    return phoneNumber
  }

  const rules = countryPhoneRules[countryCode]
  if (!rules) {
    return phoneNumber // Fallback if rules not found
  }

  let cleanNumber = phoneNumber.replace(/\D/g, "") // Remove all non-digits

  // If number already has country code, extract just the local part
  if (phoneNumber.startsWith(countryCode)) {
    cleanNumber = phoneNumber.replace(countryCode, "")
  }

  // Apply country-specific formatting
  if (rules.removeLeadingZero && cleanNumber.startsWith("0")) {
    cleanNumber = cleanNumber.substring(1)
  }

  // Add leading zero for local display if needed
  if (rules.addLeadingZero && !cleanNumber.startsWith("0")) {
    cleanNumber = `0${cleanNumber}`
  }

  return cleanNumber
}

/**
 * Format phone number for storage (with country code)
 * @param countryCode - Country code (e.g., "+92")
 * @param phoneNumber - Raw phone number
 * @returns Formatted phone number for storage
 */
export function formatPhoneForStorage(
  countryCode: string,
  phoneNumber: string
): string {
  if (!phoneNumber) return ""

  const rules = countryPhoneRules[countryCode] ?? countryPhoneRules.default
  let cleanNumber = phoneNumber.replace(/\D/g, "") // Remove all non-digits

  // If number already has country code, extract just the local part
  if (phoneNumber.startsWith(countryCode)) {
    cleanNumber = phoneNumber.replace(countryCode, "")
  }

  // Apply country-specific formatting
  if (rules.removeLeadingZero && cleanNumber.startsWith("0")) {
    cleanNumber = cleanNumber.substring(1)
  }

  // Return with country code for storage
  return `${countryCode}${cleanNumber}`
}

/**
 * Parse a full phone number and extract country code and local number
 * @param fullPhoneNumber - Full phone number with country code
 * @returns Object with countryCode and phoneNumber
 */
export function parsePhoneNumber(fullPhoneNumber: string): {
  countryCode: string
  phoneNumber: string
} {
  if (!fullPhoneNumber) {
    return { countryCode: "+92", phoneNumber: "" }
  }

  // Find matching country code
  const country = countryCodes.find((country) =>
    fullPhoneNumber.startsWith(country.phoneCode)
  )

  if (country) {
    const localNumber = fullPhoneNumber.replace(country.phoneCode, "")
    return {
      countryCode: country.phoneCode,
      phoneNumber: localNumber,
    }
  }

  // Default to Pakistan if no country code found
  return {
    countryCode: "+92",
    phoneNumber: fullPhoneNumber,
  }
}

/**
 * Validate phone number based on country rules
 * @param countryCode - Country code
 * @param phoneNumber - Phone number to validate
 * @returns Validation result with error message if invalid
 */
export function validatePhoneNumber(
  countryCode: string,
  phoneNumber: string
): {
  isValid: boolean
  errorMessage?: string
} {
  if (!phoneNumber) {
    return { isValid: false, errorMessage: "Phone number is required" }
  }

  let cleanNumber = phoneNumber.replace(/\D/g, "")

  // Remove country code if present in the phone number
  if (phoneNumber.startsWith(countryCode)) {
    cleanNumber = phoneNumber.replace(countryCode, "")
  }

  // Pakistan-specific validation
  if (countryCode === "+92") {
    const rules = countryPhoneRules[countryCode]
    if (!rules) {
      return { isValid: true }
    }

    // Remove leading zero for validation
    if (rules.removeLeadingZero && cleanNumber.startsWith("0")) {
      cleanNumber = cleanNumber.substring(1)
    }

    // Check length for Pakistan (10 digits)
    if (cleanNumber.length < rules.minLength) {
      return {
        isValid: false,
        errorMessage: `Phone number must be at least ${rules.minLength} digits`,
      }
    }

    if (cleanNumber.length > rules.maxLength) {
      return {
        isValid: false,
        errorMessage: `Phone number must be no more than ${rules.maxLength} digits`,
      }
    }

    return { isValid: true }
  }

  // For other countries: use international standards (7-15 digits)
  // ITU-T E.164 standard: minimum 7 digits, maximum 15 digits (excluding country code)
  const MIN_INTERNATIONAL = 7
  const MAX_INTERNATIONAL = 15

  if (cleanNumber.length < MIN_INTERNATIONAL) {
    return {
      isValid: false,
      errorMessage: `Phone number must be at least ${MIN_INTERNATIONAL} digits`,
    }
  }

  if (cleanNumber.length > MAX_INTERNATIONAL) {
    return {
      isValid: false,
      errorMessage: `Phone number must be no more than ${MAX_INTERNATIONAL} digits`,
    }
  }

  return { isValid: true }
}

/**
 * Get country-specific placeholder text
 * @param countryCode - Country code
 * @returns Placeholder text for input field
 */
export function getPhonePlaceholder(countryCode: string): string {
  // Pakistan-specific placeholder
  if (countryCode === "+92") {
    const rules = countryPhoneRules[countryCode]
    if (rules?.addLeadingZero) {
      return `0${"X".repeat(rules.minLength - 1)}`
    }
    return "X".repeat(rules?.minLength || 10)
  }

  // For other countries: use international standard (7-15 digits)
  // Show minimum as placeholder
  return "X".repeat(7)
}

/**
 * Get country-specific help text
 * @param countryCode - Country code
 * @returns Help text for the user (only for Pakistan)
 */
export function getPhoneHelpText(countryCode: string): string {
  // Only show help text for Pakistan since we have specific validation rules
  if (countryCode === "+92") {
    return "Enter your 10-digit Pakistani number (e.g., 03001234567)"
  }

  // Return empty string for all other countries
  return ""
}
