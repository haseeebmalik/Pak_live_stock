/* eslint-disable no-nested-ternary */

import type { $Enums } from "@package/db"

import { addDays, MOCK_ANCHOR_DATE, ymd, ymdHm } from "../time"

export type SellerContractListItem = {
  id: string
  productType: $Enums.FarmType
  subtype: string
  quantity: string
  buyerName: string
  buyerPhone?: string
  buyerLocation: string
  deliveryFrequency: string
  period: string
  periodStartIso?: string
  periodEndIso?: string
  pricePerUnit: string
  totalOrderValue?: string
  totalContractValue: string
  timeSlot: { startTime: string; endTime: string; timezone?: string }
  hasOwnVehicle: boolean
  status:
    | "PENDING_OFFER" // instead of Pending, we show Offer Sent when applicable
    | "OFFER_SENT"
    | "BUYER_COUNTER"
    | "OFFER_ACCEPTED"
    | "OFFER_REJECTED"
    | "ACTIVE"
    | "PAUSED"
    | "COMPLETED"
    | "CANCELLED"
  offersCount: number
  ordersGenerated: number
  nextDelivery: string
  createdAt: string
  expiresAt?: string
  expiresAtIso?: string
  // timestamps for tracking UI
  confirmedAtIso?: string
  activatedAtIso?: string
  // Weight range for chicken products (matches schema field)
  weightRangeInKgPerUnit?: string
  // Egg size for egg products (matches schema enum)
  eggSize?: $Enums.EggSize
  eggCategory?: "TABLE_EGGS" | "HATCHING_EGGS"
  eggSubtype?: string
}

const base = MOCK_ANCHOR_DATE

function computeTotalOrderValue(
  quantity: string,
  pricePerUnit: string
): string | undefined {
  // quantity like "2,000 kg" | "416.7 dozen" | "500 liters"
  // pricePerUnit like "PKR 540/kg" | "PKR 240/dozen" | "PKR 180/liter"
  const qMatch = quantity.match(/([\d,.]+)/)
  const pMatch = pricePerUnit.match(/PKR\s*([\d,.]+)/i)
  if (!qMatch || !pMatch) return undefined
  const q = parseFloat(qMatch[1].replace(/,/g, ""))
  const p = parseFloat(pMatch[1].replace(/,/g, ""))
  if (!isFinite(q) || !isFinite(p)) return undefined
  const val = Math.round(q * p)
  return `PKR ${val.toLocaleString("en-US")}`
}

const seed: SellerContractListItem[] = [
  {
    id: "SCON-2001",
    productType: "CHICKEN",
    subtype: "BROILER",
    quantity: "2,000 kg",
    buyerName: "Al Barakah Foods",
    buyerPhone: "+92-300-1234567",
    buyerLocation: "DHA Phase 5, Lahore",
    deliveryFrequency: "Weekly",
    period: `${ymd(addDays(base, -15))} → ${ymd(addDays(base, 75))}`,
    periodStartIso: addDays(base, -15).toISOString(),
    periodEndIso: addDays(base, 75).toISOString(),
    pricePerUnit: "PKR 540/kg",
    totalOrderValue: computeTotalOrderValue("2,000 kg", "PKR 540/kg"),
    totalContractValue: "PKR 12,960,000",
    timeSlot: { startTime: "08:00", endTime: "10:00" },
    hasOwnVehicle: true,
    status: "ACTIVE",
    offersCount: 5,
    ordersGenerated: 12,
    nextDelivery: ymd(addDays(base, 1)),
    createdAt: addDays(base, -20).toISOString(),
    confirmedAtIso: addDays(base, -18).toISOString(),
    activatedAtIso: addDays(base, -15).toISOString(),
    weightRangeInKgPerUnit: "2-3",
  },
  {
    id: "SCON-2002",
    productType: "EGG",
    subtype: "GOLDEN",
    quantity: "416.7 dozen",
    buyerName: "Offer Sent Test Buyer",
    buyerPhone: "+92-301-2345678",
    buyerLocation: "Gulberg, Lahore",
    deliveryFrequency: "Weekly",
    period: `${ymd(addDays(base, 0))} → ${ymd(addDays(base, 180))}`,
    periodStartIso: addDays(base, 0).toISOString(),
    periodEndIso: addDays(base, 180).toISOString(),
    pricePerUnit: "PKR 240/dozen",
    totalOrderValue: computeTotalOrderValue("416.7 dozen", "PKR 240/dozen"),
    totalContractValue: "PKR 2,400,000",
    timeSlot: { startTime: "06:00", endTime: "08:00" },
    hasOwnVehicle: false,
    status: "OFFER_SENT",
    offersCount: 3,
    ordersGenerated: 0,
    nextDelivery: "Awaiting confirmation",
    createdAt: addDays(base, -2).toISOString(),
    expiresAt: ymdHm(addDays(base, 1)),
    expiresAtIso: addDays(base, 1).toISOString(),
    eggSize: "MEDIUM",
    eggCategory: "TABLE_EGGS",
    eggSubtype: "GOLDEN",
  },
  {
    id: "SCON-2003",
    productType: "MILK",
    subtype: "BUFFALO",
    quantity: "500 liters",
    buyerName: "City Mart Karachi",
    buyerPhone: "+92-302-3456789",
    buyerLocation: "Karachi",
    deliveryFrequency: "Weekly",
    period: `${ymd(addDays(base, -5))} → ${ymd(addDays(base, 85))}`,
    periodStartIso: addDays(base, -5).toISOString(),
    periodEndIso: addDays(base, 85).toISOString(),
    pricePerUnit: "PKR 180/liter",
    totalOrderValue: computeTotalOrderValue("500 liters", "PKR 180/liter"),
    totalContractValue: "PKR 4,680,000",
    timeSlot: { startTime: "07:00", endTime: "09:00" },
    hasOwnVehicle: false,
    status: "BUYER_COUNTER",
    offersCount: 2,
    ordersGenerated: 0,
    nextDelivery: "Awaiting counter response",
    createdAt: addDays(base, -6).toISOString(),
    expiresAt: ymdHm(addDays(base, 2)),
    expiresAtIso: addDays(base, 2).toISOString(),
  },
]

export function getSellerAllContracts(): SellerContractListItem[] {
  const generated = Array.from({ length: 9 }, (_, i) => {
    const id = 2010 + i
    const statuses: SellerContractListItem["status"][] = [
      "OFFER_SENT",
      "BUYER_COUNTER",
      "ACTIVE",
      "PAUSED",
    ]
    const status = statuses[i % statuses.length]
    const start = addDays(base, -((i % 6) * 7))
    const end = addDays(start, 90)
    const productType = (["CHICKEN", "EGG", "MILK"] as $Enums.FarmType[])[i % 3]
    const weightRanges = ["1-2", "2-3", "3-4"]
    return {
      id: `SCON-${id}`,
      productType,
      subtype: ["BROILER", "DESI", "BUFFALO"][i % 3],
      quantity: ["1,200 kg", "250 dozen", "400 liters"][i % 3],
      buyerName: ["Test Buyer", "Metro Cash & Carry", "Imtiaz Supermarket"][
        i % 3
      ],
      buyerPhone: ["+92-300-1111111", "+92-301-2222222", "+92-302-3333333"][
        i % 3
      ],
      buyerLocation: ["Lahore", "Karachi", "Islamabad"][i % 3],
      deliveryFrequency: ["Weekly", "Every 2 days", "Daily"][i % 3],
      period: `${ymd(start)} → ${ymd(end)}`,
      periodStartIso: start.toISOString(),
      periodEndIso: end.toISOString(),
      pricePerUnit: ["PKR 535/kg", "PKR 228/dozen", "PKR 175/liter"][i % 3],
      totalOrderValue: computeTotalOrderValue(
        ["1,200 kg", "250 dozen", "400 liters"][i % 3],
        ["PKR 535/kg", "PKR 228/dozen", "PKR 175/liter"][i % 3]
      ),
      totalContractValue: `PKR ${(1200000 + i * 75000).toLocaleString("en-US")}`,
      timeSlot: {
        startTime: ["08:00", "06:00", "07:00"][i % 3],
        endTime: ["10:00", "08:00", "09:00"][i % 3],
      },
      hasOwnVehicle: i % 2 === 0,
      status,
      offersCount: (i % 4) + 1,
      ordersGenerated:
        status === "ACTIVE" || status === "PAUSED" ? (i % 7) + 3 : 0,
      nextDelivery:
        status === "ACTIVE"
          ? ymd(addDays(base, (i % 3) + 1))
          : status === "PAUSED"
            ? "Paused"
            : "Awaiting confirmation",
      createdAt: addDays(base, -10 - i).toISOString(),
      expiresAt: ymdHm(addDays(base, (i % 5) - 1)),
      expiresAtIso: addDays(base, (i % 5) - 1).toISOString(),
      weightRangeInKgPerUnit:
        productType === "CHICKEN"
          ? weightRanges[i % weightRanges.length]
          : undefined,
      eggSize:
        productType === "EGG"
          ? (["SMALL", "MEDIUM", "LARGE", "EXTRA_LARGE"] as $Enums.EggSize[])[
              i % 4
            ]
          : undefined,
      eggCategory:
        productType === "EGG"
          ? i % 2 === 0
            ? "TABLE_EGGS"
            : "HATCHING_EGGS"
          : undefined,
      eggSubtype:
        productType === "EGG"
          ? i % 2 === 0
            ? (["DESI", "POULTRY_LAYER", "GOLDEN"] as const)[i % 3]
            : (["FERTILE_LAYER_EGG", "FERTILE_BROILER_EGG"] as const)[i % 2]
          : undefined,
    } satisfies SellerContractListItem
  })
  return [...seed, ...generated]
}

export function getSellerRecentContracts(): SellerContractListItem[] {
  return getSellerAllContracts().slice(0, 6)
}

export function getSellerContractById(
  id: string
): SellerContractListItem | undefined {
  return getSellerAllContracts().find((c) => c.id === id)
}

export function getSellerContractStatusDisplay(
  status: SellerContractListItem["status"]
): { label: string; className: string; priority: number } {
  switch (status) {
    case "OFFER_SENT":
      return {
        label: "Offer Sent",
        className: "bg-blue-100 text-blue-800",
        priority: 2,
      }
    case "BUYER_COUNTER":
      return {
        label: "🔥 Buyer's Counter Offer",
        className:
          "bg-green-100 text-green-800 ring-2 ring-green-300 font-semibold",
        priority: 1,
      }
    case "OFFER_ACCEPTED":
      return {
        label: "Offer Accepted",
        className: "bg-green-100 text-green-800",
        priority: 1,
      }
    case "OFFER_REJECTED":
      return {
        label: "Offer Rejected",
        className: "bg-red-100 text-red-800",
        priority: 10,
      }
    case "ACTIVE":
      return {
        label: "Active",
        className: "bg-green-100 text-green-800",
        priority: 3,
      }
    case "PAUSED":
      return {
        label: "Paused",
        className: "bg-yellow-100 text-yellow-800",
        priority: 4,
      }
    case "COMPLETED":
      return {
        label: "Completed",
        className: "bg-gray-100 text-gray-800",
        priority: 5,
      }
    case "CANCELLED":
      return {
        label: "Cancelled",
        className: "bg-red-100 text-red-800",
        priority: 6,
      }
    case "PENDING_OFFER":
    default:
      return {
        label: "Pending",
        className: "bg-gray-100 text-gray-800",
        priority: 9,
      }
  }
}
