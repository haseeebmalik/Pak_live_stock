"use client"

import { useState } from "react"

import { Card, CardTitle } from "@package/ui/card"
import { ANIMAL_CATEGORIES, CATEGORY_TO_SUBCATEGORIES } from "@package/utils"

import type { AnimalCategory } from "@package/utils"

function getCategoryIcon(category: AnimalCategory): string {
  switch (category) {
    case "LIVESTOCK":
      return "🐮"
    case "PET":
      return "🐶"
    case "AQUATIC":
      return "🐠"
    default:
      return "🐦"
  }
}

export function CategorySelector() {
  const [selectedCategory, setSelectedCategory] =
    useState<AnimalCategory | null>(null)

  return (
    <div className="mb-8">
      <h2 className="mb-4 text-2xl font-bold">Browse by Category</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {ANIMAL_CATEGORIES.map((category: AnimalCategory) => (
          <Card
            key={category}
            className={`flex cursor-pointer flex-col items-center justify-center border-2 p-4 text-center ${selectedCategory === category ? "border-blue-500 bg-blue-50" : "border-gray-200 bg-white"} transition-all duration-200 hover:border-blue-500 hover:bg-blue-50`}
            onClick={() => setSelectedCategory(category)}
          >
            {/* Icon based on category - Placeholder for now */}
            <div className="mb-2 text-4xl">{getCategoryIcon(category)}</div>
            <CardTitle className="text-lg font-semibold capitalize">
              {category.toLowerCase()}
            </CardTitle>
          </Card>
        ))}
      </div>

      {/* Subcategories - This will need state to show based on selected category */}
      <div className="mt-8">
        <h3 className="mb-3 text-xl font-bold">
          {selectedCategory
            ? `Subcategories for ${selectedCategory.toLowerCase()}`
            : "Select a Category Above to View Subcategories"}
        </h3>
        <div className="flex flex-wrap gap-3">
          {selectedCategory &&
            CATEGORY_TO_SUBCATEGORIES[selectedCategory].map(
              (subcategory: string) => (
                <button
                  key={subcategory}
                  className="rounded-full bg-blue-500 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-600"
                >
                  {subcategory.toLowerCase().replace(/_/g, " ")}
                </button>
              )
            )}
        </div>
      </div>
    </div>
  )
}
