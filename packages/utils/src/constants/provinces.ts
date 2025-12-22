/* eslint-disable @typescript-eslint/no-unnecessary-condition*/
/**
 * Pakistan Province Constants
 *
 * Defines the standard province values used across the application.
 * These match the actual database storage format (UPPERCASE).
 */

export const PAKISTAN_PROVINCES = {
  PUNJAB: "PUNJAB",
  SINDH: "SINDH",
  KHYBER_PAKHTUNKHWA: "KP", // Database stores as KP
  BALOCHISTAN: "BALOCHISTAN",
} as const

/**
 * Province filter values used in frontend components
 * These are lowercase, URL-friendly versions for filters
 */
export const PROVINCE_FILTER_VALUES = {
  PUNJAB: "punjab",
  SINDH: "sindh",
  KHYBER_PAKHTUNKHWA: "khyber-pakhtunkhwa",
  BALOCHISTAN: "balochistan",
} as const

/**
 * Province form values used in order/farm creation forms
 * These are uppercase values for form consistency
 */
export const PROVINCE_FORM_VALUES = {
  PUNJAB: "PUNJAB",
  SINDH: "SINDH",
  KHYBER_PAKHTUNKHWA: "KP", // Note: KP is used in forms for Khyber Pakhtunkhwa
  BALOCHISTAN: "BALOCHISTAN",
} as const

/**
 * Province display labels for UI components (human-readable)
 */
export const PROVINCE_LABELS = {
  [PROVINCE_FILTER_VALUES.PUNJAB]: "Punjab",
  [PROVINCE_FILTER_VALUES.SINDH]: "Sindh",
  [PROVINCE_FILTER_VALUES.KHYBER_PAKHTUNKHWA]: "Khyber Pakhtunkhwa",
  [PROVINCE_FILTER_VALUES.BALOCHISTAN]: "Balochistan",
} as const

/**
 * Array format for Select components (filter dropdowns)
 */
export const PROVINCES_SELECT_OPTIONS = [
  { value: PROVINCE_FILTER_VALUES.PUNJAB, label: "Punjab" },
  { value: PROVINCE_FILTER_VALUES.SINDH, label: "Sindh" },
  {
    value: PROVINCE_FILTER_VALUES.KHYBER_PAKHTUNKHWA,
    label: "Khyber Pakhtunkhwa",
  },
  { value: PROVINCE_FILTER_VALUES.BALOCHISTAN, label: "Balochistan" },
] as const

/**
 * Array format for Select components with "All" option (for filters)
 */
export const PROVINCES_WITH_ALL_OPTIONS = [
  { value: "ALL", label: "All provinces" },
  ...PROVINCES_SELECT_OPTIONS,
] as const

/**
 * Array format for form Select components (using uppercase values)
 */
export const PROVINCES_FORM_OPTIONS = [
  { value: PROVINCE_FORM_VALUES.PUNJAB, label: "Punjab" },
  { value: PROVINCE_FORM_VALUES.SINDH, label: "Sindh" },
  {
    value: PROVINCE_FORM_VALUES.KHYBER_PAKHTUNKHWA,
    label: "Khyber Pakhtunkhwa",
  },
  { value: PROVINCE_FORM_VALUES.BALOCHISTAN, label: "Balochistan" },
] as const

/**
 * Mapping from filter values to database values
 * Used for case-insensitive filtering
 */
export const FILTER_TO_DB_PROVINCE_MAP = {
  [PROVINCE_FILTER_VALUES.PUNJAB]: PAKISTAN_PROVINCES.PUNJAB,
  [PROVINCE_FILTER_VALUES.SINDH]: PAKISTAN_PROVINCES.SINDH,
  [PROVINCE_FILTER_VALUES.KHYBER_PAKHTUNKHWA]:
    PAKISTAN_PROVINCES.KHYBER_PAKHTUNKHWA,
  [PROVINCE_FILTER_VALUES.BALOCHISTAN]: PAKISTAN_PROVINCES.BALOCHISTAN,
} as const

/**
 * Mapping from form values to database values
 * Used when processing form submissions
 */
export const FORM_TO_DB_PROVINCE_MAP = {
  [PROVINCE_FORM_VALUES.PUNJAB]: PAKISTAN_PROVINCES.PUNJAB,
  [PROVINCE_FORM_VALUES.SINDH]: PAKISTAN_PROVINCES.SINDH,
  [PROVINCE_FORM_VALUES.KHYBER_PAKHTUNKHWA]:
    PAKISTAN_PROVINCES.KHYBER_PAKHTUNKHWA,
  [PROVINCE_FORM_VALUES.BALOCHISTAN]: PAKISTAN_PROVINCES.BALOCHISTAN,
} as const

/**
 * Type definitions
 */
export type ProvinceFilterValue =
  (typeof PROVINCE_FILTER_VALUES)[keyof typeof PROVINCE_FILTER_VALUES]
export type ProvinceDbValue =
  (typeof PAKISTAN_PROVINCES)[keyof typeof PAKISTAN_PROVINCES]

/**
 * Utility function to convert filter value to database value
 */
export function getDbProvinceValue(
  filterValue: string
): ProvinceDbValue | null {
  const normalizedValue = filterValue.toLowerCase() as ProvinceFilterValue
  return FILTER_TO_DB_PROVINCE_MAP[normalizedValue] || null
}

/**
 * Utility function to convert form value to database value
 */
export function getDbProvinceFromForm(
  formValue: string
): ProvinceDbValue | null {
  const upperValue = formValue.toUpperCase()
  return (
    FORM_TO_DB_PROVINCE_MAP[
      upperValue as keyof typeof FORM_TO_DB_PROVINCE_MAP
    ] || null
  )
}

/**
 * Universal utility function to convert any province value to database format
 * Handles filter values, form values, and already correct database values
 */
export function normalizeProvinceToDb(value: string): ProvinceDbValue | null {
  // Handle all possible existing formats
  const normalizedValue = value.toLowerCase().trim()

  // Direct mapping for all known formats to database format (UPPERCASE)
  const allFormatMappings: Record<string, ProvinceDbValue> = {
    // Filter format (lowercase-kebab) → Database format (UPPERCASE)
    punjab: PAKISTAN_PROVINCES.PUNJAB,
    sindh: PAKISTAN_PROVINCES.SINDH,
    "khyber-pakhtunkhwa": PAKISTAN_PROVINCES.KHYBER_PAKHTUNKHWA,
    balochistan: PAKISTAN_PROVINCES.BALOCHISTAN,

    // Possible variations
    kp: PAKISTAN_PROVINCES.KHYBER_PAKHTUNKHWA,
    "khyber pakhtunkhwa": PAKISTAN_PROVINCES.KHYBER_PAKHTUNKHWA,
    khyberpakhtunkhwa: PAKISTAN_PROVINCES.KHYBER_PAKHTUNKHWA,
  }

  const mapped = allFormatMappings[normalizedValue]
  if (mapped) return mapped

  // Check if it's already a valid database value (Title Case)
  if (Object.values(PAKISTAN_PROVINCES).includes(value as ProvinceDbValue)) {
    return value as ProvinceDbValue
  }

  return null
}

/**
 * Utility function to check if a value is a valid province filter
 */
export function isValidProvinceFilter(
  value: string
): value is ProvinceFilterValue {
  return Object.values(PROVINCE_FILTER_VALUES).includes(
    value as ProvinceFilterValue
  )
}
