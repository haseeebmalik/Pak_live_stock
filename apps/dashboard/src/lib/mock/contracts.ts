/* eslint-disable no-nested-ternary, max-lines */
/* eslint-disable @typescript-eslint/no-unnecessary-condition */

/*
Centralized mock data for Contracts and related entities
Shares the same mock time anchor helpers as orders for consistency.
*/

import type { $Enums } from "@package/db"

// Reuse helpers from orders mock to keep a single anchor/time utilities
import { addDays, MOCK_ANCHOR_DATE, MOCK_ANCHOR_ISO, ymd, ymdHm } from "./time"

// Types aligned to UI list/detail needs and schema
export type ContractListItem = {
  id: string
  productType: $Enums.FarmType
  quantity: string
  pricePerUnit?: string
  totalOrderValue?: string
  totalContractValue?: string
  status: $Enums.ContractStatus
  deliveryFrequency: $Enums.DeliveryFrequency
  timeSlot: string
  period: string
  nextDelivery: string
  ordersGenerated: number
  offersCount?: number
  hasOffers?: boolean
  isPaused?: boolean
  // UI-friendly formatted expiry and raw ISO for timers
  expiresAt?: string
  expiresAtIso?: string
  // Weight range for chicken products (matches schema field)
  weightRangeInKgPerUnit?: string
  // Egg size for egg products (matches schema enum)
  eggSize?: $Enums.EggSize
  // Egg category/subtype (for EGG products)
  eggCategory?: "TABLE_EGGS" | "HATCHING_EGGS"
  eggSubtype?: string
}

export type ContractDetails = ContractListItem & {
  address: string
  includeWeekends: boolean
  includeHolidays: boolean
  hasOwnVehicle: boolean
  startDate: string
  endDate: string
  extensionEndDate?: string
  lastOrderDeliveryDate?: string
  isExtendable: boolean
  maxExtensionDays?: number
  extensionRequestDeadline?: string
  // If cancelled, indicates which stage the contract reached before cancellation
  cancelledAtStage?: $Enums.ContractStatus
  // Seller info (available when contract is confirmed and beyond)
  sellerInfo?: {
    id: string
    name: string
    level: string
    farmName: string
    farmLocation: string
    phone: string
    joinedDate?: string
  }
}

// Compute effective status from dates to ensure UI consistency
function getEffectiveContractStatus(
  contract: ContractDetails
): $Enums.ContractStatus {
  const terminal = new Set<$Enums.ContractStatus>([
    "CONTRACT_CANCELLED",
    "CONTRACT_TERMINATED",
  ])
  if (terminal.has(contract.status)) return contract.status
  // Use extensionEndDate when available, else endDate
  const finalEndIso = contract.extensionEndDate ?? contract.endDate
  const finalEnd = new Date(finalEndIso)
  // Compare against the shared mock anchor date for determinism
  if (MOCK_ANCHOR_DATE.getTime() > finalEnd.getTime()) {
    return "CONTRACT_ENDED"
  }
  return contract.status
}

// Build seed contracts covering ALL ContractStatus values
const base = MOCK_ANCHOR_DATE

const seedContracts: ContractDetails[] = [
  // CONTRACT_PENDING
  {
    id: "CON-3001",
    productType: "CHICKEN",
    quantity: "1,000 kg",
    pricePerUnit: "PKR 520/kg",
    totalOrderValue: "PKR 520,000",
    totalContractValue: "PKR 15,600,000",
    status: "CONTRACT_PENDING",
    deliveryFrequency: "WEEKLY",
    timeSlot: "08:00 - 10:00 PKT",
    period: `${ymd(addDays(base, 1))} → ${ymd(addDays(base, 120))}`,
    nextDelivery: "Awaiting confirmation",
    ordersGenerated: 0,
    hasOffers: true,
    offersCount: 3,
    weightRangeInKgPerUnit: "2-3",
    address: "123 Main Street, Lahore, Punjab, Pakistan",
    includeWeekends: false,
    includeHolidays: false,
    hasOwnVehicle: false,
    startDate: addDays(base, 1).toISOString(),
    endDate: addDays(base, 120).toISOString(),
    isExtendable: true,
    maxExtensionDays: 60,
    extensionRequestDeadline: ymdHm(addDays(base, 119)),
    // Contract confirmation deadline (24h after creation in real flow)
    expiresAt: addDays(base, 1).toISOString(),
  },
  // CONTRACT_CONFIRMED
  {
    id: "CON-3002",
    productType: "EGG",
    quantity: "600 dozen",
    pricePerUnit: "PKR 500/dozen",
    totalOrderValue: "PKR 300,000",
    totalContractValue: "PKR 900,000",
    status: "CONTRACT_CONFIRMED",
    deliveryFrequency: "EVERY_2_DAYS",
    timeSlot: "07:00 - 09:00 PKT",
    period: `${ymd(addDays(base, -2))} → ${ymd(addDays(base, 88))}`,
    nextDelivery: ymd(addDays(base, 2)),
    ordersGenerated: 2,
    hasOffers: true,
    offersCount: 1,
    address: "456 Business Ave, Karachi, Sindh, Pakistan",
    includeWeekends: false,
    includeHolidays: false,
    hasOwnVehicle: true,
    startDate: addDays(base, -2).toISOString(),
    endDate: addDays(base, 88).toISOString(),
    isExtendable: true,
    maxExtensionDays: 30,
    extensionRequestDeadline: ymdHm(addDays(base, 87)),
    expiresAt: addDays(base, 2).toISOString(),
    eggSize: "LARGE",
    eggCategory: "TABLE_EGGS",
    eggSubtype: "GOLDEN",
    // Seller information for confirmed contract
    sellerInfo: {
      id: "SELLER-2001",
      name: "Ahmed Hassan",
      level: "TOP_RATED",
      farmName: "Al-Noor Poultry Farm",
      farmLocation: "Lahore, Punjab, Pakistan",
      phone: "+92-300-1234567",
      joinedDate: "2023-01-15T00:00:00.000Z",
    },
  },
  // CONTRACT_ACTIVE
  {
    id: "CON-3003",
    productType: "MILK",
    quantity: "200 liters",
    pricePerUnit: "PKR 180/liter",
    totalOrderValue: "PKR 36,000",
    totalContractValue: "PKR 1,080,000",
    status: "CONTRACT_ACTIVE",
    deliveryFrequency: "DAILY",
    timeSlot: "08:00 - 10:00 PKT",
    period: `${ymd(addDays(base, -30))} → ${ymd(addDays(base, 60))}`,
    nextDelivery: ymd(addDays(base, 1)),
    ordersGenerated: 12,
    hasOffers: true,
    offersCount: 2,
    address: "Plot 12, Gulshan-e-Iqbal, Karachi",
    includeWeekends: false,
    includeHolidays: false,
    hasOwnVehicle: false,
    startDate: addDays(base, -30).toISOString(),
    endDate: addDays(base, 60).toISOString(),
    extensionEndDate: addDays(base, 90).toISOString(),
    lastOrderDeliveryDate: addDays(base, 90).toISOString(),
    isExtendable: true,
    maxExtensionDays: 90,
    extensionRequestDeadline: ymdHm(addDays(base, 89)),
    expiresAt: addDays(base, 3).toISOString(),
    // Seller information for active contract
    sellerInfo: {
      id: "SELLER-2002",
      name: "Fatima Ali",
      level: "LEVEL_2",
      farmName: "Green Valley Farms",
      farmLocation: "Karachi, Sindh, Pakistan",
      phone: "+92-301-2345678",
      joinedDate: "2023-03-20T00:00:00.000Z",
    },
  },
  // CONTRACT_PAUSED
  {
    id: "CON-3004",
    productType: "CHICKEN",
    quantity: "800 kg",
    pricePerUnit: "PKR 510/kg",
    totalOrderValue: "PKR 408,000",
    totalContractValue: "PKR 10,000,000",
    status: "CONTRACT_PAUSED",
    deliveryFrequency: "WEEKLY",
    timeSlot: "10:00 - 12:00 PKT",
    period: `${ymd(addDays(base, -60))} → ${ymd(addDays(base, 30))}`,
    nextDelivery: "Paused",
    ordersGenerated: 20,
    hasOffers: false,
    offersCount: 0,
    isPaused: true,
    address: "Rawalpindi, Pakistan",
    includeWeekends: false,
    includeHolidays: false,
    hasOwnVehicle: true,
    startDate: addDays(base, -60).toISOString(),
    endDate: addDays(base, 30).toISOString(),
    isExtendable: false,
    expiresAt: addDays(base, -1).toISOString(),
  },
  // CONTRACT_EXPIRED
  {
    id: "CON-3005",
    productType: "CHICKEN",
    quantity: "800 kg",
    pricePerUnit: "PKR 510/kg",
    totalOrderValue: "PKR 408,000",
    totalContractValue: "PKR 10,000,000",
    status: "CONTRACT_EXPIRED",
    deliveryFrequency: "WEEKLY",
    timeSlot: "11:00 - 13:00 PKT",
    period: `${ymd(addDays(base, -200))} → ${ymd(addDays(base, -20))}`,
    nextDelivery: "Expired",
    ordersGenerated: 0,
    hasOffers: false,
    offersCount: 0,
    weightRangeInKgPerUnit: "1-2",
    address: "Islamabad, Pakistan",
    includeWeekends: false,
    includeHolidays: false,
    hasOwnVehicle: false,
    startDate: addDays(base, -200).toISOString(),
    endDate: addDays(base, -20).toISOString(),
    isExtendable: false,
    expiresAt: addDays(base, -10).toISOString(),
  },
  // CONTRACT_CANCELLED
  {
    id: "CON-3006",
    productType: "EGG",
    quantity: "400 dozen",
    pricePerUnit: "PKR 480/dozen",
    totalOrderValue: "PKR 192,000",
    totalContractValue: "PKR 600,000",
    status: "CONTRACT_CANCELLED",
    deliveryFrequency: "EVERY_3_DAYS",
    timeSlot: "06:00 - 08:00 PKT",
    period: `${ymd(addDays(base, -120))} → ${ymd(addDays(base, 10))}`,
    nextDelivery: "N/A",
    ordersGenerated: 14,
    hasOffers: false,
    offersCount: 0,
    address: "Faisalabad, Pakistan",
    includeWeekends: false,
    includeHolidays: false,
    hasOwnVehicle: true,
    startDate: addDays(base, -120).toISOString(),
    endDate: addDays(base, 10).toISOString(),
    isExtendable: false,
    expiresAt: addDays(base, -2).toISOString(),
    // Cancelled after confirmation (before activation)
    cancelledAtStage: "CONTRACT_CONFIRMED",
    eggSize: "MEDIUM",
    eggCategory: "TABLE_EGGS",
    eggSubtype: "POULTRY_LAYER",
  },
  // CONTRACT_TERMINATED
  {
    id: "CON-3007",
    productType: "MILK",
    quantity: "250 liters",
    pricePerUnit: "PKR 185/liter",
    totalOrderValue: "PKR 46,250",
    totalContractValue: "PKR 1,300,000",
    status: "CONTRACT_TERMINATED",
    deliveryFrequency: "DAILY",
    timeSlot: "09:00 - 11:00 PKT",
    period: `${ymd(addDays(base, -90))} → ${ymd(addDays(base, 30))}`,
    nextDelivery: "Terminated",
    ordersGenerated: 18,
    hasOffers: false,
    offersCount: 0,
    address: "Multan, Pakistan",
    includeWeekends: false,
    includeHolidays: false,
    hasOwnVehicle: false,
    startDate: addDays(base, -90).toISOString(),
    endDate: addDays(base, 30).toISOString(),
    isExtendable: false,
    expiresAt: addDays(base, -5).toISOString(),
  },
  // CONTRACT_ENDED
  {
    id: "CON-3008",
    productType: "EGG",
    quantity: "300 dozen",
    pricePerUnit: "PKR 470/dozen",
    totalOrderValue: "PKR 141,000",
    totalContractValue: "PKR 450,000",
    status: "CONTRACT_ENDED",
    deliveryFrequency: "WEEKLY",
    timeSlot: "06:00 - 08:00 PKT",
    period: `${ymd(addDays(base, -180))} → ${ymd(addDays(base, -1))}`,
    nextDelivery: "Ended",
    ordersGenerated: 40,
    hasOffers: false,
    offersCount: 0,
    address: "Karachi, Pakistan",
    includeWeekends: false,
    includeHolidays: false,
    hasOwnVehicle: true,
    startDate: addDays(base, -180).toISOString(),
    endDate: addDays(base, -1).toISOString(),
    isExtendable: false,
    expiresAt: addDays(base, -1).toISOString(),
    eggSize: "LARGE",
    eggCategory: "TABLE_EGGS",
    eggSubtype: "DESI",
  },
]

// Expand programmatically for list views
const generated: ContractDetails[] = Array.from({ length: 12 }, (_, i) => {
  const idNum = 3100 + i
  const statuses: $Enums.ContractStatus[] = [
    "CONTRACT_PENDING",
    "CONTRACT_CONFIRMED",
    "CONTRACT_ACTIVE",
    "CONTRACT_PAUSED",
  ]
  const status = statuses[i % statuses.length]
  const start = addDays(base, -((i % 7) * 5))
  const end = addDays(start, 90)
  const freq: $Enums.DeliveryFrequency[] = [
    "DAILY",
    "EVERY_2_DAYS",
    "EVERY_3_DAYS",
    "WEEKLY",
  ]
  const productType = (["CHICKEN", "EGG", "MILK"] as $Enums.FarmType[])[i % 3]
  const weightRanges = ["1-2", "2-3", "3-4"]
  return {
    id: `CON-${idNum}`,
    productType,
    quantity: `${500 + i * 25} ${["kg", "dozen", "liters"][i % 3]}`,
    pricePerUnit: ["PKR 520/kg", "PKR 500/dozen", "PKR 180/liter"][i % 3],
    totalContractValue: `PKR ${(500000 + i * 50000).toLocaleString("en-US")}`,
    status,
    deliveryFrequency: freq[i % freq.length],
    timeSlot: [
      "08:00 - 10:00 PKT",
      "07:00 - 09:00 PKT",
      "06:00 - 08:00 PKT",
      "10:00 - 12:00 PKT",
    ][i % 4],
    period: `${ymd(start)} → ${ymd(end)}`,
    nextDelivery:
      status === "CONTRACT_PENDING"
        ? "Awaiting confirmation"
        : status === "CONTRACT_PAUSED"
          ? "Paused"
          : i % 4 === 0
            ? ymd(addDays(base, 1))
            : i % 4 === 1
              ? ymd(addDays(base, 2))
              : i % 4 === 2
                ? "Paused"
                : ymd(addDays(base, 7)),
    ordersGenerated:
      status === "CONTRACT_CONFIRMED" ||
      status === "CONTRACT_ACTIVE" ||
      status === "CONTRACT_PAUSED"
        ? 2 + (i % 10)
        : 0,
    hasOffers: i % 3 !== 0,
    offersCount: i % 3 !== 0 ? (i % 2) + 1 : 0,
    isPaused: status === "CONTRACT_PAUSED",
    address: "Pakistan",
    includeWeekends: i % 5 === 0,
    includeHolidays: i % 6 === 0,
    hasOwnVehicle: i % 2 === 0,
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    isExtendable: i % 4 !== 0,
    extensionRequestDeadline: ymdHm(addDays(end, -1)),
    expiresAt: addDays(base, (i % 6) - 2).toISOString(),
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
        ? (["TABLE_EGGS", "HATCHING_EGGS"] as const)[i % 2]
        : undefined,
    eggSubtype:
      productType === "EGG"
        ? (
            [
              "DESI",
              "POULTRY_LAYER",
              "GOLDEN",
              "FERTILE_LAYER_EGG",
              "FERTILE_BROILER_EGG",
            ] as const
          )[i % 5]
        : undefined,
  }
})

const contracts: ContractDetails[] = [...seedContracts, ...generated]

// List APIs
export function getAllContracts(): ContractListItem[] {
  return contracts.map((c) => ({
    id: c.id,
    productType: c.productType,
    quantity: c.quantity,
    pricePerUnit: c.pricePerUnit,
    totalOrderValue: c.totalOrderValue,
    totalContractValue: c.totalContractValue,
    status: getEffectiveContractStatus(c),
    deliveryFrequency: c.deliveryFrequency,
    timeSlot: c.timeSlot,
    period: c.period,
    nextDelivery: c.nextDelivery,
    ordersGenerated: c.ordersGenerated,
    offersCount: c.offersCount,
    hasOffers: c.hasOffers,
    isPaused: c.isPaused,
    expiresAt: c.expiresAt ? ymdHm(new Date(c.expiresAt)) : undefined,
    expiresAtIso: c.expiresAt,
  }))
}

export function getRecentContracts(): ContractListItem[] {
  return getAllContracts().slice(0, 6)
}

export function getContractById(
  contractId: string
): ContractDetails | undefined {
  const c = contracts.find((c) => c.id === contractId)
  if (!c) return undefined
  // Return a shallow copy with effective status so detail pages stay consistent
  return { ...c, status: getEffectiveContractStatus(c) }
}

// Contract offers (schema: ContractOffer + ContractOfferResponse)
export type ContractOffer = {
  id: string
  contractId: string
  farmId: string
  farmName: string
  farmRating: number
  pricePerUnit: number
  totalContractValue: number
  offersTransport: boolean
  status: $Enums.ContractOfferStatus
  offerAttemptNumber: number
  createdAt: string
  expiresAt: string
  // Seller information
  sellerName: string
  sellerLevel: string
  sellerRating: number
  sellerReviewCount: number
}

export function getOffersForContract(contractId: string): ContractOffer[] {
  const contract = getContractById(contractId)
  const contractExpiresAt = contract
    ? addDays(MOCK_ANCHOR_DATE, 1)
    : addDays(MOCK_ANCHOR_DATE, 1)
  const farms = [
    {
      id: "FARM-201",
      name: "Al-Noor Poultry Farm",
      rating: 4.8,
      sellerName: "Ahmed Hassan",
      sellerLevel: "TOP_RATED",
      sellerRating: 4.9,
      sellerReviewCount: 127,
    },
    {
      id: "FARM-202",
      name: "Green Valley Farms",
      rating: 4.6,
      sellerName: "Fatima Ali",
      sellerLevel: "LEVEL_2",
      sellerRating: 4.7,
      sellerReviewCount: 89,
    },
    {
      id: "FARM-203",
      name: "Pak Fresh Agro",
      rating: 4.4,
      sellerName: "Muhammad Khan",
      sellerLevel: "LEVEL_1",
      sellerRating: 4.5,
      sellerReviewCount: 56,
    },
  ]
  const statuses: $Enums.ContractOfferStatus[] = [
    "CONTRACT_OFFER_PENDING",
    "CONTRACT_OFFER_ACCEPTED",
    "CONTRACT_OFFER_REJECTED",
    "CONTRACT_OFFER_COUNTERED",
    "CONTRACT_OFFER_WITHDRAWN",
    "CONTRACT_OFFER_EXPIRED",
  ]
  return farms.map((f, i) => ({
    id: `COFFER-${contractId}-${i + 1}`,
    contractId,
    farmId: f.id,
    farmName: f.name,
    farmRating: f.rating,
    pricePerUnit: 520 + i * 7,
    totalContractValue: 1200000 + i * 100000,
    offersTransport: i % 2 === 0,
    status: statuses[i % statuses.length],
    offerAttemptNumber: (i % 3) + 1,
    createdAt: addDays(MOCK_ANCHOR_DATE, 0 - (i % 2)).toISOString(),
    expiresAt: contractExpiresAt.toISOString(),
    sellerName: f.sellerName,
    sellerLevel: f.sellerLevel,
    sellerRating: f.sellerRating,
    sellerReviewCount: f.sellerReviewCount,
  }))
}

export type ContractOfferResponse = {
  id: string
  contractOfferId: string
  buyerId: string
  action: $Enums.OfferAction
  counterPricePerUnit?: number
  counterTotalContractValue?: number
  counterTransportOffer?: boolean
  counterOfferAccepted: boolean
  createdAt: string
}

export function getResponsesForContractOffer(
  contractOfferId: string
): ContractOfferResponse[] {
  const actions: $Enums.OfferAction[] = ["ACCEPT", "REJECT", "COUNTER"]
  return actions.map((a, i) => ({
    id: `CBRESP-${contractOfferId}-${i + 1}`,
    contractOfferId,
    buyerId: `USER-${300 + i}`,
    action: a,
    counterPricePerUnit: a === "COUNTER" ? 515 + i * 3 : undefined,
    counterTotalContractValue:
      a === "COUNTER" ? 1100000 + i * 50000 : undefined,
    counterTransportOffer: a === "COUNTER" ? i % 2 === 0 : undefined,
    counterOfferAccepted: a === "ACCEPT",
    createdAt: addDays(MOCK_ANCHOR_DATE, -1 - i).toISOString(),
  }))
}

// Contract extensions over all statuses
export type ContractExtension = {
  id: string
  contractId: string
  extensionDays: number
  extensionStartDate: string
  extensionEndDate: string
  reason?: string
  status: $Enums.ContractExtensionStatus
  requestedBy: string
  respondedBy?: string
  responseReason?: string
  createdAt: string
  respondedAt?: string
  expiresAt: string
}

export function getExtensionsForContract(
  contractId: string
): ContractExtension[] {
  // Special-case: return exactly two extension requests for CON-3002
  // One expired (expiresAt in the past) and one active (expiresAt in the future)
  if (contractId === "CON-3002") {
    const start1 = addDays(MOCK_ANCHOR_DATE, 20)
    const end1 = addDays(start1, 15)
    const start2 = addDays(MOCK_ANCHOR_DATE, 25)
    const end2 = addDays(start2, 20)

    return [
      {
        id: `EXT-${contractId}-EXPIRED`,
        contractId,
        extensionDays: 15,
        extensionStartDate: start1.toISOString(),
        extensionEndDate: end1.toISOString(),
        reason: "Testing expired extension",
        status: "CONTRACT_EXTENSION_REQUESTED",
        requestedBy: "buyer",
        respondedBy: undefined,
        responseReason: undefined,
        createdAt: addDays(MOCK_ANCHOR_DATE, -2).toISOString(),
        respondedAt: undefined,
        expiresAt: addDays(MOCK_ANCHOR_DATE, -1).toISOString(),
      },
      {
        id: `EXT-${contractId}-ACTIVE`,
        contractId,
        extensionDays: 20,
        extensionStartDate: start2.toISOString(),
        extensionEndDate: end2.toISOString(),
        reason: "Testing active extension",
        status: "CONTRACT_EXTENSION_REQUESTED",
        requestedBy: "seller",
        respondedBy: undefined,
        responseReason: undefined,
        createdAt: addDays(MOCK_ANCHOR_DATE, 0).toISOString(),
        respondedAt: undefined,
        expiresAt: addDays(MOCK_ANCHOR_DATE, 1).toISOString(),
      },
    ]
  }

  const statuses: $Enums.ContractExtensionStatus[] = [
    "CONTRACT_EXTENSION_REQUEST_WITHDRAWN",
    "CONTRACT_EXTENSION_REQUEST_EXPIRED",
    "CONTRACT_EXTENSION_REQUESTED",
    "CONTRACT_EXTENSION_ACCEPTED",
    "CONTRACT_EXTENSION_REJECTED",
  ]
  return statuses.map((s, i) => {
    const start = addDays(MOCK_ANCHOR_DATE, 60 + i * 10)
    const end = addDays(start, 30)
    return {
      id: `EXT-${contractId}-${i + 1}`,
      contractId,
      extensionDays: 30 + i * 5,
      extensionStartDate: start.toISOString(),
      extensionEndDate: end.toISOString(),
      reason: [
        "Seasonal demand increase",
        "Operational constraints",
        "Continuity of supply",
        "Agreed by both parties",
        "Market conditions",
      ][i],
      status: s,
      requestedBy: `USER-${400 + i}`,
      respondedBy:
        s.includes("ACCEPTED") || s.includes("REJECTED")
          ? `USER-${450 + i}`
          : undefined,
      responseReason:
        s === "CONTRACT_EXTENSION_ACCEPTED"
          ? "Approved for continuity"
          : s === "CONTRACT_EXTENSION_REJECTED"
            ? "Not feasible"
            : undefined,
      createdAt: addDays(MOCK_ANCHOR_DATE, -10 - i).toISOString(),
      respondedAt:
        s.includes("ACCEPTED") || s.includes("REJECTED")
          ? addDays(MOCK_ANCHOR_DATE, -9 - i).toISOString()
          : undefined,
      expiresAt: addDays(MOCK_ANCHOR_DATE, -7 + i).toISOString(),
    }
  })
}

// Contract cancellation (single latest record if any)
export type ContractCancellation = {
  id: string
  contractId: string
  cancelledByID: string
  reasonCategory: string
  isAutomatic: boolean
  cancelledAt: string
  cancelledByRole?: $Enums.Role
}

export function getCancellationForContract(
  contractId: string
): ContractCancellation | undefined {
  const contract = getContractById(contractId)
  if (!contract) return undefined
  if (contract.status !== "CONTRACT_CANCELLED") return undefined
  return {
    id: `CCAN-${contractId}`,
    contractId,
    cancelledByID: "USER-999",
    reasonCategory: "BUYER_REQUEST",
    isAutomatic: false,
    cancelledAt: addDays(MOCK_ANCHOR_DATE, -1).toISOString(),
    cancelledByRole: "CLIENT",
  }
}

// Activities for contracts using unified ActivityType
export type ContractActivity = {
  id: string
  contractId: string
  performedById: string
  activityType: $Enums.ContractStatus
  description: string
  createdAt: string
}

export function getActivitiesForContract(
  contractId: string
): ContractActivity[] {
  const contract = getContractById(contractId)
  if (!contract) {
    return [
      {
        id: `CACT-${contractId}-1`,
        contractId,
        performedById: `USER-550`,
        activityType: "CONTRACT_PENDING",
        description: "CONTRACT PENDING",
        createdAt: addDays(MOCK_ANCHOR_DATE, -3).toISOString(),
      },
    ]
  }

  const flow: $Enums.ContractStatus[] = [
    "CONTRACT_PENDING",
    "CONTRACT_CONFIRMED",
    "CONTRACT_ACTIVE",
  ]

  let types: $Enums.ContractStatus[] = []

  switch (contract.status) {
    case "CONTRACT_PENDING":
      types = ["CONTRACT_PENDING"]
      break
    case "CONTRACT_CONFIRMED":
      types = ["CONTRACT_PENDING", "CONTRACT_CONFIRMED"]
      break
    case "CONTRACT_ACTIVE":
      types = flow
      break
    case "CONTRACT_PAUSED":
      types = [...flow, "CONTRACT_PAUSED"]
      break
    case "CONTRACT_EXPIRED":
      types = [...flow, "CONTRACT_EXPIRED"]
      break
    case "CONTRACT_CANCELLED":
      // Include up to cancelled stage if provided, then cancelled
      if (
        contract.cancelledAtStage &&
        flow.includes(contract.cancelledAtStage)
      ) {
        const idx = flow.indexOf(contract.cancelledAtStage)
        types = [...flow.slice(0, idx + 1), "CONTRACT_CANCELLED"]
      } else {
        types = ["CONTRACT_PENDING", "CONTRACT_CANCELLED"]
      }
      break
    case "CONTRACT_TERMINATED":
      types = [...flow, "CONTRACT_TERMINATED"]
      break
    case "CONTRACT_ENDED":
      types = [...flow, "CONTRACT_ENDED"]
      break
    default:
      types = ["CONTRACT_PENDING"]
  }

  return types.map((t, i) => ({
    id: `CACT-${contractId}-${i + 1}`,
    contractId,
    performedById: `USER-${550 + i}`,
    activityType: t,
    description: t.replace(/_/g, " "),
    createdAt: addDays(MOCK_ANCHOR_DATE, -3 + i).toISOString(),
  }))
}

// Build a canonical, strictly ordered timeline for a contract from activities and status
export function buildContractTimeline(contractId: string): {
  createdAt: string
  confirmedAt?: string
  activatedAt?: string
  endedAt?: string
  expiredAt?: string
  cancelledAt?: string
  terminatedAt?: string
  cancelledAtStage?: $Enums.ContractStatus
  terminatedAtStage?: $Enums.ContractStatus
} {
  const contract = getContractById(contractId)
  const createdAt =
    contract?.startDate ?? addDays(MOCK_ANCHOR_DATE, -3).toISOString()
  const activities = getActivitiesForContract(contractId)
    .slice()
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )

  // Initialize with createdAt (pending at creation time)
  let confirmedAt: string | undefined
  let activatedAt: string | undefined
  let endedAt: string | undefined
  let expiredAt: string | undefined
  let cancelledAt: string | undefined
  let terminatedAt: string | undefined
  let cancelledAtStage: $Enums.ContractStatus | undefined
  let terminatedAtStage: $Enums.ContractStatus | undefined

  for (let i = 0; i < activities.length; i++) {
    const a = activities[i]
    if (a.activityType === "CONTRACT_CONFIRMED") confirmedAt = a.createdAt
    if (a.activityType === "CONTRACT_ACTIVE") activatedAt = a.createdAt
    if (a.activityType === "CONTRACT_ENDED") endedAt = a.createdAt
    if (a.activityType === "CONTRACT_EXPIRED") expiredAt = a.createdAt
    if (a.activityType === "CONTRACT_CANCELLED") {
      cancelledAt = a.createdAt
      // previous non-terminal activity represents the stage at which cancellation occurred
      const prev = activities[i - 1]
      const prevType = prev?.activityType
      cancelledAtStage =
        prevType && prevType !== "CONTRACT_CANCELLED"
          ? prevType
          : contract?.cancelledAtStage || undefined
    }
    if (a.activityType === "CONTRACT_TERMINATED") {
      terminatedAt = a.createdAt
      const prev = activities[i - 1]
      const prevType = prev?.activityType
      terminatedAtStage =
        prevType && prevType !== "CONTRACT_TERMINATED" ? prevType : undefined
    }
  }

  // Enforce terminal events to be the last timestamp if present
  const terminalDates = [expiredAt, cancelledAt, terminatedAt]
    .filter(Boolean)
    .map((d) => new Date(d as string).getTime())
  if (terminalDates.length > 0) {
    const maxTerminal = new Date(Math.max(...terminalDates)).toISOString()
    if (expiredAt) expiredAt = maxTerminal
    if (cancelledAt) cancelledAt = maxTerminal
    if (terminatedAt) terminatedAt = maxTerminal
    // No stages after terminal
    if (
      activatedAt &&
      new Date(activatedAt).getTime() > new Date(maxTerminal).getTime()
    ) {
      activatedAt = undefined
    }
    if (
      confirmedAt &&
      new Date(confirmedAt).getTime() > new Date(maxTerminal).getTime()
    ) {
      confirmedAt = undefined
    }
  }

  return {
    createdAt,
    confirmedAt,
    activatedAt,
    endedAt,
    expiredAt,
    cancelledAt,
    terminatedAt,
    cancelledAtStage,
    terminatedAtStage,
  }
}

export const MockContracts = {
  anchorIso: MOCK_ANCHOR_ISO,
  anchorDate: MOCK_ANCHOR_DATE,
  getAllContracts,
  getRecentContracts,
  getContractById,
  getOffersForContract,
  getResponsesForContractOffer,
  getExtensionsForContract,
  getCancellationForContract,
  getActivitiesForContract,
  buildTimeline: buildContractTimeline,
  getEffectiveContractStatus,
}
