export const ANIMAL_CATEGORIES = [
  "LIVESTOCK",
  "PET",
  "AQUATIC",
  "BIRD",
] as const
export type AnimalCategory = (typeof ANIMAL_CATEGORIES)[number]

export const ANIMAL_SUBCATEGORIES = [
  // Livestock
  "COW",
  "BUFFALO",
  "GOAT",
  "SHEEP",
  "CAMEL",
  "HORSE",
  "DONKEY",
  "MULE",
  // Pets
  "DOG",
  "CAT",
  "RABBIT",
  "MONKEY",
  "SQUIRREL",
  "GUINEA_PIG",
  "HAMSTER",
  // Aquatic
  "FISH",
  "TURTLE_TORTOISE",
  // Birds
  "PARROT",
  "PIGEON",
  "CHICKEN_HEN",
  "DUCK",
  "GOOSE",
  "TURKEY",
  "PEACOCK",
  "DOVE",
  "LOVEBIRD",
  "CANARY",
  "BUDGIE",
  "COCKATIEL",
] as const
export type AnimalSubcategory = (typeof ANIMAL_SUBCATEGORIES)[number]

export const CATEGORY_TO_SUBCATEGORIES: Record<
  AnimalCategory,
  readonly AnimalSubcategory[]
> = {
  LIVESTOCK: [
    "COW",
    "BUFFALO",
    "GOAT",
    "SHEEP",
    "CAMEL",
    "HORSE",
    "DONKEY",
    "MULE",
  ] as const,
  PET: [
    "DOG",
    "CAT",
    "RABBIT",
    "MONKEY",
    "SQUIRREL",
    "GUINEA_PIG",
    "HAMSTER",
  ] as const,
  AQUATIC: ["FISH", "TURTLE_TORTOISE"] as const,
  BIRD: [
    "PARROT",
    "PIGEON",
    "CHICKEN_HEN",
    "DUCK",
    "GOOSE",
    "TURKEY",
    "PEACOCK",
    "DOVE",
    "LOVEBIRD",
    "CANARY",
    "BUDGIE",
    "COCKATIEL",
  ] as const,
}

export function getSubcategoriesFor(
  category: AnimalCategory
): readonly AnimalSubcategory[] {
  return CATEGORY_TO_SUBCATEGORIES[category]
}

export function isValidCategorySubcategoryPair(
  category: AnimalCategory,
  subcategory: AnimalSubcategory
): boolean {
  return CATEGORY_TO_SUBCATEGORIES[category].includes(subcategory)
}
