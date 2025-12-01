// Farm Product Categories (B2B Marketplace)
export const FARM_PRODUCT_TYPES = ["CHICKEN", "EGG", "MILK"] as const
export type FarmProductType = (typeof FARM_PRODUCT_TYPES)[number]

// Farm Product Subtypes
export const CHICKEN_SUBTYPES = ["BROILER", "DESI", "LAYER"] as const
export type ChickenSubtype = (typeof CHICKEN_SUBTYPES)[number]

// Egg hierarchy
export const EGG_CATEGORIES = ["TABLE_EGGS", "HATCHING_EGGS"] as const
export type EggCategory = (typeof EGG_CATEGORIES)[number]

// Table Eggs (for eating)
export const TABLE_EGG_SUBTYPES = ["DESI", "POULTRY_LAYER", "GOLDEN"] as const
export type TableEggSubtype = (typeof TABLE_EGG_SUBTYPES)[number]

// Hatching Eggs (for breeding)
export const HATCHING_EGG_SUBTYPES = [
  "FERTILE_LAYER_EGG",
  "FERTILE_BROILER_EGG",
] as const
export type HatchingEggSubtype = (typeof HATCHING_EGG_SUBTYPES)[number]

// Flattened legacy compatibility list (optional usage in UI)
export const EGG_SUBTYPES = [
  ...TABLE_EGG_SUBTYPES,
  ...HATCHING_EGG_SUBTYPES,
] as const
export type EggSubtype = (typeof EGG_SUBTYPES)[number]

export const MILK_SUBTYPES = ["COW", "BUFFALO"] as const
export type MilkSubtype = (typeof MILK_SUBTYPES)[number]

// Egg sizes in grams
export const EGG_SIZES = [
  "SMALL", // 40-50g
  "MEDIUM", // 50-60g
  "LARGE", // 60-70g
  "EXTRA_LARGE", // 70g+
] as const
export type EggSize = (typeof EGG_SIZES)[number]

export const EGG_SIZE_WEIGHTS = {
  SMALL: "40-50g",
  MEDIUM: "50-60g",
  LARGE: "60-70g",
  EXTRA_LARGE: "70g+",
} as const

export const EGG_SIZE_LABELS = {
  SMALL: "Small",
  MEDIUM: "Medium",
  LARGE: "Large",
  EXTRA_LARGE: "Extra Large",
} as const

// Chicken weight ranges in kg per unit
export const CHICKEN_WEIGHT_RANGES = ["1-2kg", "2-3kg", "3-4kg"] as const
export type ChickenWeightRange = (typeof CHICKEN_WEIGHT_RANGES)[number]

export const CHICKEN_WEIGHT_RANGE_LABELS = {
  "1-2kg": "1-2 kg per chick",
  "2-3kg": "2-3 kg per chick",
  "3-4kg": "3-4 kg per chick",
} as const

// Product type to subtypes mapping
export const PRODUCT_TO_SUBTYPES: Record<FarmProductType, readonly string[]> = {
  CHICKEN: CHICKEN_SUBTYPES,
  EGG: EGG_SUBTYPES,
  MILK: MILK_SUBTYPES,
} as const

// Egg category → subtypes mapping
export const EGG_CATEGORY_TO_SUBTYPES: Record<EggCategory, readonly string[]> =
  {
    TABLE_EGGS: TABLE_EGG_SUBTYPES,
    HATCHING_EGGS: HATCHING_EGG_SUBTYPES,
  } as const

// Units for each product type
export const PRODUCT_UNITS = {
  CHICKEN: "kg",
  EGG: "dozen",
  MILK: "liter",
} as const

// Helpers
export function getSubtypesFor(
  productType: FarmProductType
): readonly string[] {
  return PRODUCT_TO_SUBTYPES[productType]
}

export function getEggSubtypesFor(category: EggCategory): readonly string[] {
  return EGG_CATEGORY_TO_SUBTYPES[category]
}

export function getUnitFor(productType: FarmProductType): string {
  return PRODUCT_UNITS[productType]
}

export function formatProductDisplay(
  productType: FarmProductType,
  subtype: string,
  size?: EggSize
): string {
  if (productType === "EGG") {
    return size
      ? `${productType} - ${subtype} (${size})`
      : `${productType} - ${subtype}`
  }
  return `${productType} - ${subtype}`
}
