// Farm Product Categories (B2B Marketplace)
export const FARM_PRODUCT_TYPES = ["CHICKEN", "EGG", "MILK"] as const
export type FarmProductType = (typeof FARM_PRODUCT_TYPES)[number]

// Farm Product Subtypes
export const CHICKEN_SUBTYPES = ["BROILER", "DESI", "LAYER"] as const
export type ChickenSubtype = (typeof CHICKEN_SUBTYPES)[number]

export const EGG_SUBTYPES = ["DESI", "POULTRY", "LAYER"] as const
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

// Product type to subtypes mapping
export const PRODUCT_TO_SUBTYPES: Record<FarmProductType, readonly string[]> = {
  CHICKEN: CHICKEN_SUBTYPES,
  EGG: EGG_SUBTYPES,
  MILK: MILK_SUBTYPES,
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

// Current market rates (PKR) - Updated daily
export const CURRENT_MARKET_RATES = {
  "CHICKEN-BROILER": 540,
  "CHICKEN-DESI": 720,
  "CHICKEN-LAYER": 600,
  "EGG-DESI": 22,
  "EGG-POULTRY": 20,
  "EGG-LAYER": 18,
  "MILK-COW": 160,
  "MILK-BUFFALO": 180,
} as const

export function getCurrentRate(
  productType: FarmProductType,
  subtype: string
): number {
  const key = `${productType}-${subtype}` as keyof typeof CURRENT_MARKET_RATES
  return CURRENT_MARKET_RATES[key]
}

export function formatCurrency(amount: number): string {
  return `PKR ${amount.toLocaleString()}`
}
