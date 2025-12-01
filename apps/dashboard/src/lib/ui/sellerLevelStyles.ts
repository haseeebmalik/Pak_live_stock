/* eslint-disable @typescript-eslint/no-unnecessary-condition */

import type { $Enums } from "@package/db"

type SellerLevelKey = keyof typeof $Enums.SellerLevel | string

export type SellerLevelStyle = {
  badgeClass: string
  displayName: string
}

const LEVEL_STYLES: Record<string, SellerLevelStyle> = {
  NEW_SELLER: {
    // Fresh, trustworthy blue for new sellers (lowest level)
    badgeClass:
      "bg-gradient-to-r from-blue-500 to-indigo-600 text-white border-blue-400 shadow-md",
    displayName: "New Seller",
  },
  LEVEL_1: {
    // Warm orange for early established sellers
    badgeClass:
      "bg-gradient-to-r from-orange-500 to-amber-600 text-white border-orange-400 shadow-md",
    displayName: "Level 1",
  },
  LEVEL_2: {
    // Professional purple for advanced sellers
    badgeClass:
      "bg-gradient-to-r from-violet-500 to-purple-600 text-white border-violet-400 shadow-md",
    displayName: "Level 2",
  },
  TOP_RATED: {
    // Premium teal/emerald for elite sellers
    badgeClass:
      "bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-emerald-400 shadow-lg",
    displayName: "Top Rated",
  },
  ACE: {
    // Gold/platinum for the highest level - Ultra elite sellers with exceptional performance
    badgeClass:
      "bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 text-white border-amber-300 shadow-xl ring-2 ring-amber-200/50",
    displayName: "Ace",
  },
}

export function normalizeSellerLevel(level: string): string {
  return level.replace(/\s+/g, "_").toUpperCase()
}

export function getSellerLevelStyle(level: SellerLevelKey): SellerLevelStyle {
  const key = normalizeSellerLevel(String(level))
  const style = LEVEL_STYLES[key]

  if (style) {
    return style
  }

  // Fallback for unknown levels
  return {
    badgeClass:
      "bg-gradient-to-r from-blue-500 to-indigo-600 text-white border-blue-400 shadow-md",
    displayName: key
      .toLowerCase()
      .replace(/_/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase()),
  }
}

export function formatSellerLevel(level: string): string {
  return normalizeSellerLevel(level)
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (l) => l.toUpperCase())
}
