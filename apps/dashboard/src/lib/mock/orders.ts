/* eslint-disable max-lines */

/*
Centralized mock data for Orders and related entities
Keeps a single time anchor for deterministic dates across components.
*/

import type { $Enums } from "@package/db"

import { addDays, MOCK_ANCHOR_DATE, MOCK_ANCHOR_ISO, ymd, ymdHm } from "./time"

export type OrderListItem = {
  id: string
  productType: $Enums.FarmType
  subtype: string
  quantity: string
  totalAmount: string
  pricePerUnit?: number
  status: $Enums.OrderStatus
  createdAt: string
  deliveryDate?: string
  deliveryTimeSlot?: { startTime: string; endTime: string; timezone: string }
  hasOwnVehicle?: boolean
  offersCount?: number
  expiresAt?: string
  // When true, this order is contract-generated and should be hidden from independent orders lists
  isRecurringOrder?: boolean
  // Transport provider information
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  // Weight range for chicken products (matches schema field)
  weightRangeInKgPerUnit?: string
  // Egg size for egg products (matches schema enum)
  eggSize?: $Enums.EggSize
  eggCategory?: $Enums.EggCategory
  eggSubtype?: $Enums.EggSubtype | string
}

export type OrderDetails = OrderListItem & {
  deliveryLocation: string
  deliveryProvince?: string
  deliveryDistrict?: string
  deliveryTehsil?: string
  specialRequirements?: string
  offersCount?: number
  negotiationsCount?: number
  hasOffers?: boolean
  // Buyer info present in seed data
  buyerName?: string
  buyerPhone?: string
  buyerLocation?: string
  updatedAt?: string
  cancellationReason?: string
  cancelledBy?: "BUYER" | "SELLER" | "SYSTEM"
  cancelledAtStage?: $Enums.OrderStatus
  whatsappLocationLink?: string
  deliveredAt?: string
  hasReview?: boolean
  // Seller info (available when order is confirmed and beyond)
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

// Build a comprehensive set covering all order statuses
const base = MOCK_ANCHOR_DATE

// Buyer-specific orders only - seller test orders moved to sellerData.ts

const seedOrders: OrderDetails[] = [
  {
    id: "ORD-1023",
    productType: "CHICKEN",
    subtype: "BROILER",
    quantity: "1,200 kg",
    totalAmount: "PKR 648,000",
    pricePerUnit: 540,
    status: "ORDER_PENDING",
    createdAt: addDays(base, -2).toISOString(),
    deliveryDate: ymd(addDays(base, 2)),
    hasOwnVehicle: false,
    deliveryTimeSlot: { startTime: "08:00", endTime: "10:00", timezone: "PKT" },
    offersCount: 4,
    hasOffers: true,
    expiresAt: addDays(base, -1).toISOString().slice(0, 16) + ":00Z",
    deliveryLocation: "123 Main Street, Lahore, Punjab, Pakistan",
    deliveryProvince: "Punjab",
    deliveryDistrict: "Lahore",
    deliveryTehsil: "Lahore",
    weightRangeInKgPerUnit: "2-3",
    specialRequirements:
      "Fresh chickens, weight range 1.5-2.5 kg each. Halal certification required.",
  },
  {
    id: "ORD-1022",
    productType: "EGG",
    subtype: "DESI",
    quantity: "800 dozen",
    totalAmount: "PKR 440,000",
    pricePerUnit: 550,
    status: "ORDER_PENDING",
    createdAt: addDays(base, -3).toISOString(),
    deliveryDate: ymd(addDays(base, 1)),
    hasOwnVehicle: true,
    deliveryTimeSlot: { startTime: "09:00", endTime: "11:00", timezone: "PKT" },
    offersCount: 2,
    hasOffers: true,
    expiresAt: addDays(base, 2).toISOString().slice(0, 16) + ":00Z",
    deliveryLocation: "456 Business Ave, Karachi, Sindh, Pakistan",
    deliveryProvince: "Sindh",
    deliveryDistrict: "Karachi",
    deliveryTehsil: "Karachi",
    eggSize: "MEDIUM",
    eggCategory: "TABLE_EGGS",
    eggSubtype: "DESI",
  },
  {
    id: "ORD-1021",
    productType: "CHICKEN",
    subtype: "BROILER",
    quantity: "600 kg",
    totalAmount: "PKR 324,000",
    pricePerUnit: 540,
    status: "ORDER_CONFIRMED",
    createdAt: addDays(base, -4).toISOString(),
    deliveryDate: ymd(addDays(base, 3)),
    hasOwnVehicle: false,
    deliveryTimeSlot: { startTime: "07:00", endTime: "09:00", timezone: "PKT" },
    offersCount: 1,
    deliveryLocation: "456 Business Ave, Karachi, Sindh, Pakistan",
    deliveryProvince: "Sindh",
    deliveryDistrict: "Karachi",
    deliveryTehsil: "Karachi",
    weightRangeInKgPerUnit: "2-3",
    sellerInfo: {
      id: "SELLER-001",
      name: "Ahmed Hassan",
      level: "LEVEL_2",
      farmName: "Al-Noor Poultry Farm",
      farmLocation: "Lahore, Punjab",
      phone: "+92-300-1234567",
      joinedDate: "2023-01-15T00:00:00Z",
    },
  },
  {
    id: "ORD-1020",
    productType: "MILK",
    subtype: "BUFFALO",
    quantity: "500 liters",
    totalAmount: "PKR 90,000",
    pricePerUnit: 180,
    status: "ORDER_DISPATCHED",
    createdAt: addDays(base, -5).toISOString(),
    deliveryDate: ymd(addDays(base, 0)),
    hasOwnVehicle: false,
    deliveryTimeSlot: { startTime: "08:00", endTime: "10:00", timezone: "PKT" },
    deliveryLocation: "House 12, F-8, Islamabad, Pakistan",
    deliveryProvince: "Islamabad",
    deliveryDistrict: "Islamabad",
    deliveryTehsil: "Islamabad",
    whatsappLocationLink: "https://wa.me/923001234567",
    driverName: "Ahmad Ali",
    driverPhone: "+92-300-1234567",
    vehicleNumber: "LEA-1234",
    sellerInfo: {
      id: "SELLER-002",
      name: "Fatima Khan",
      level: "LEVEL_2",
      farmName: "Green Valley Dairy Farm",
      farmLocation: "Rawalpindi, Punjab",
      phone: "+92-301-2345678",
      joinedDate: "2023-03-20T00:00:00Z",
    },
  },
  {
    id: "ORD-1019",
    productType: "EGG",
    subtype: "POULTRY_LAYER",
    quantity: "1,000 dozen",
    totalAmount: "PKR 200,000",
    pricePerUnit: 200,
    status: "ORDER_DELIVERED",
    createdAt: addDays(base, -6).toISOString(),
    deliveryDate: ymd(addDays(base, -1)),
    hasOwnVehicle: false,
    deliveryTimeSlot: { startTime: "10:00", endTime: "12:00", timezone: "PKT" },
    deliveredAt: addDays(base, -0).toISOString(),
    deliveryLocation: "789 Market St, Islamabad, Pakistan",
    hasReview: false,
    driverName: "Muhammad Hassan",
    driverPhone: "+92-301-9876543",
    vehicleNumber: "KHI-5678",
    sellerInfo: {
      id: "SELLER-003",
      name: "Muhammad Ali",
      level: "TOP_RATED",
      farmName: "Capital Layers Farm",
      farmLocation: "Islamabad, Capital Territory",
      phone: "+92-302-3456789",
      joinedDate: "2022-11-10T00:00:00Z",
    },
    eggSize: "LARGE",
    eggCategory: "TABLE_EGGS",
    eggSubtype: "POULTRY_LAYER",
  },
  {
    id: "ORD-1018",
    productType: "CHICKEN",
    subtype: "DESI",
    quantity: "800 kg",
    totalAmount: "PKR 576,000",
    pricePerUnit: 720,
    status: "ORDER_CANCELLED",
    createdAt: addDays(base, -7).toISOString(),
    deliveryDate: ymd(addDays(base, -2)),
    hasOwnVehicle: true,
    weightRangeInKgPerUnit: "1-2",
    deliveryTimeSlot: { startTime: "08:00", endTime: "10:00", timezone: "PKT" },
    expiresAt: addDays(base, -1).toISOString(),
    cancellationReason: "Seller unable to fulfill due to supply constraints.",
    cancelledBy: "SELLER",
    cancelledAtStage: "ORDER_CONFIRMED",
    deliveryLocation: "123 Main Street, Lahore, Punjab, Pakistan",
  },
  {
    id: "ORD-1017",
    productType: "CHICKEN",
    subtype: "BROILER",
    quantity: "700 kg",
    totalAmount: "PKR 378,000",
    status: "ORDER_EXPIRED",
    createdAt: addDays(base, -8).toISOString(),
    deliveryDate: ymd(addDays(base, -3)),
    hasOwnVehicle: false,
    offersCount: 0,
    expiresAt: addDays(base, -7).toISOString(),
    deliveryLocation: "Lahore, Pakistan",
    weightRangeInKgPerUnit: "1-2",
  },
  {
    id: "ORD-1016",
    productType: "CHICKEN",
    subtype: "BROILER",
    quantity: "900 kg",
    totalAmount: "PKR 486,000",
    pricePerUnit: 540,
    status: "ORDER_SCHEDULED",
    createdAt: addDays(base, -1).toISOString(),
    deliveryDate: ymd(addDays(base, 1)),
    hasOwnVehicle: true,
    deliveryTimeSlot: { startTime: "09:00", endTime: "11:00", timezone: "PKT" },
    offersCount: 3,
    deliveryLocation: "Rawalpindi, Pakistan",
    weightRangeInKgPerUnit: "3-4",
    isRecurringOrder: true,
  },
  {
    id: "ORD-1015",
    productType: "MILK",
    subtype: "COW",
    quantity: "300 liters",
    totalAmount: "PKR 54,000",
    pricePerUnit: 180,
    status: "ORDER_ARRIVED",
    createdAt: addDays(base, -2).toISOString(),
    deliveryDate: ymd(addDays(base, 0)),
    hasOwnVehicle: false,
    deliveryTimeSlot: { startTime: "06:00", endTime: "08:00", timezone: "PKT" },
    deliveryLocation: "Karachi, Pakistan",
    driverName: "Ali Raza",
    driverPhone: "+92-302-5555555",
    vehicleNumber: "KHI-9999",
    sellerInfo: {
      id: "SELLER-004",
      name: "Sara Ahmed",
      level: "LEVEL_1",
      farmName: "Sunrise Dairy Farm",
      farmLocation: "Karachi, Sindh",
      phone: "+92-303-4567890",
      joinedDate: "2023-06-15T00:00:00Z",
    },
  },
]

// Expand with a few generated entries to simulate pagination
function parseAmount(amount: string): number {
  return Number(String(amount).replace(/[^0-9.-]/g, "")) || 0
}

function parseQuantity(quantity: string): { value: number; unit: string } {
  const match = quantity.match(/([0-9.,]+)\s*(.*)/)
  if (!match) return { value: 0, unit: "" }
  const value = Number(match[1].replace(/,/g, "")) || 0
  const unit = (match[2] || "").trim()
  return { value, unit }
}

const generated: OrderDetails[] = Array.from({ length: 12 }, (_, i) => {
  const idNum = 1000 + i
  const statuses: $Enums.OrderStatus[] = [
    "ORDER_PENDING",
    "ORDER_CONFIRMED",
    "ORDER_DISPATCHED",
    "ORDER_DELIVERED",
    "ORDER_CANCELLED",
  ]
  const status = statuses[i % statuses.length]
  const created = addDays(base, -(i % 10) - 1)
  const qtyStr = `${500 + i * 10} ${["kg", "dozen", "liters"][i % 3]}`
  const totalAmountStr = `PKR ${(200000 + i * 10000).toLocaleString("en-US")}`
  const { value: qtyVal } = parseQuantity(qtyStr)
  const amtVal = parseAmount(totalAmountStr)
  const ppu = qtyVal > 0 ? Math.round(amtVal / qtyVal) : undefined
  const productType = (["CHICKEN", "EGG", "MILK"] as $Enums.FarmType[])[i % 3]
  const weightRanges = ["1-2", "2-3", "3-4"]
  return {
    id: `ORD-${idNum}`,
    productType,
    subtype: ["BROILER", "DESI", "BUFFALO"][i % 3],
    quantity: qtyStr,
    totalAmount: totalAmountStr,
    pricePerUnit: ppu,
    status,
    createdAt: created.toISOString(),
    deliveryDate: ymd(addDays(base, (i % 5) - 1)),
    deliveryTimeSlot: {
      startTime: `${8 + (i % 3)}:00`,
      endTime: `${10 + (i % 3)}:00`,
      timezone: "PKT",
    },
    hasOwnVehicle: i % 2 === 0,
    offersCount: i % 4,
    expiresAt: addDays(created, 1).toISOString(),
    deliveryLocation: "Pakistan",
    isRecurringOrder: i % 5 === 0,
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
  }
})

const orders: OrderDetails[] = [...seedOrders, ...generated]

export function getAllOrders(): OrderListItem[] {
  // Return shape required by list UIs
  return orders.map((o) => ({
    id: o.id,
    productType: o.productType,
    subtype: o.subtype,
    quantity: o.quantity,
    totalAmount: o.totalAmount,
    pricePerUnit: o.pricePerUnit,
    status: o.status,
    deliveryDate: o.deliveryDate,
    deliveryTimeSlot: { startTime: "08:00", endTime: "10:00", timezone: "PKT" },
    createdAt: o.createdAt.slice(0, 10),
    hasOwnVehicle: o.hasOwnVehicle,
    offersCount: o.offersCount,
    expiresAt: o.expiresAt ? ymdHm(new Date(o.expiresAt)) : undefined,
    isRecurringOrder: o.isRecurringOrder,
    driverName: o.driverName,
    driverPhone: o.driverPhone,
    vehicleNumber: o.vehicleNumber,
  }))
}

export function getRecentOrders(): OrderListItem[] {
  return getAllOrders()
    .filter((o) => !o.isRecurringOrder)
    .filter((o) =>
      [
        "ORDER_PENDING",
        "ORDER_CONFIRMED",
        "ORDER_DISPATCHED",
        "ORDER_DELIVERED",
        "ORDER_CANCELLED",
      ].includes(o.status)
    )
    .slice(0, 6)
}

export function getOrderById(orderId: string): OrderDetails | undefined {
  return orders.find((o) => o.id === orderId)
}

// Optional: mock offers and related entities (minimal surface for UI usage)
export type Offer = {
  id: string
  orderId: string
  farmId: string
  farmName: string
  farmRating: number
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
  status: $Enums.OfferStatus
  offerAttemptNumber: number
  createdAt: string
  expiresAt: string
  // Seller information
  sellerName: string
  sellerLevel: string
}

export function getOffersForOrder(orderId: string): Offer[] {
  // Get the order to check its expiration
  const order = getOrderById(orderId)
  const orderExpiresAt = order?.expiresAt ? new Date(order.expiresAt) : null

  const baseExp = addDays(MOCK_ANCHOR_DATE, 1)
  const farms = [
    {
      id: "FARM-101",
      name: "Al-Noor Poultry Farm",
      rating: 4.8,
      sellerName: "Ahmed Hassan",
      sellerLevel: "TOP_RATED",
    },
    {
      id: "FARM-102",
      name: "Green Valley Farms",
      rating: 4.6,
      sellerName: "Fatima Ali",
      sellerLevel: "LEVEL_2",
    },
    {
      id: "FARM-103",
      name: "Pak Fresh Agro",
      rating: 4.4,
      sellerName: "Muhammad Khan",
      sellerLevel: "LEVEL_1",
    },
    {
      id: "FARM-104",
      name: "Sunrise Dairy",
      rating: 4.2,
      sellerName: "Ayesha Malik",
      sellerLevel: "ACE",
    },
    {
      id: "FARM-105",
      name: "Capital Layers",
      rating: 4.0,
      sellerName: "Hassan Sheikh",
      sellerLevel: "LEVEL_1",
    },
    {
      id: "FARM-106",
      name: "Punjab Poultry",
      rating: 3.9,
      sellerName: "Sara Ahmed",
      sellerLevel: "NEW_SELLER",
    },
  ]
  const statuses: $Enums.OfferStatus[] = [
    "OFFER_PENDING",
    "OFFER_ACCEPTED",
    "OFFER_REJECTED",
    "OFFER_COUNTERED",
    "OFFER_WITHDRAWN",
    "OFFER_EXPIRED",
  ]
  return farms.map((f, i) => {
    // Offer expires at the earlier of: offer natural expiry OR order expiry
    const offerNaturalExpiry = baseExp
    const effectiveExpiry =
      orderExpiresAt && orderExpiresAt < offerNaturalExpiry
        ? orderExpiresAt
        : offerNaturalExpiry

    return {
      id: `OFFER-${orderId}-${i + 1}`,
      orderId,
      farmId: f.id,
      farmName: f.name,
      farmRating: f.rating,
      pricePerUnit: 520 + i * 7,
      totalAmount: 260000 + i * 12500,
      offersTransport: i % 2 === 0,
      status: statuses[i % statuses.length],
      offerAttemptNumber: (i % 3) + 1,
      createdAt: addDays(MOCK_ANCHOR_DATE, 0 - (i % 2)).toISOString(),
      expiresAt: effectiveExpiry.toISOString(),
      sellerName: f.sellerName,
      sellerLevel: f.sellerLevel,
    }
  })
}

// Payments covering all statuses
export type Payment = {
  id: string
  orderId: string
  amount: number
  commission: number
  status: $Enums.PaymentStatus
  paymentMethod?: string
  transactionId?: string
  processedAt?: string
  createdAt: string
}

export function getPaymentsForOrder(orderId: string): Payment[] {
  const statuses: $Enums.PaymentStatus[] = [
    "NOT_PAYABLE",
    "PAYABLE",
    "PAID",
    "REFUNDED",
  ]
  return statuses.map((s, i) => ({
    id: `PAY-${orderId}-${i + 1}`,
    orderId,
    amount: 250000 + i * 10000,
    commission: 5000 + i * 500,
    status: s,
    paymentMethod: i % 2 === 0 ? "BANK_TRANSFER" : "CASH_ON_DELIVERY",
    transactionId: s === "PAID" ? `TX-${orderId}-${i + 1}` : undefined,
    processedAt:
      s === "PAID" ? addDays(MOCK_ANCHOR_DATE, 1).toISOString() : undefined,
    createdAt: addDays(MOCK_ANCHOR_DATE, -1 - i).toISOString(),
  }))
}

// Order reports covering all statuses
// Reports dummy data removed — reports are admin-only and not exposed to buyer/seller UIs

// Activities covering various order lifecycle events
export type Activity = {
  id: string
  orderId: string
  performedById: string
  activityType: $Enums.OrderStatus
  description: string
  createdAt: string
}

export function getActivitiesForOrder(orderId: string): Activity[] {
  const order = getOrderById(orderId)
  if (!order) {
    // Fallback: pending only for unknown orders
    return [
      {
        id: `ACT-${orderId}-1`,
        orderId,
        performedById: `USER-150`,
        activityType: "ORDER_PENDING",
        description: "ORDER PENDING",
        createdAt: addDays(MOCK_ANCHOR_DATE, -3).toISOString(),
      },
    ]
  }

  const flow: $Enums.OrderStatus[] = [
    "ORDER_PENDING",
    "ORDER_CONFIRMED",
    "ORDER_DISPATCHED",
    "ORDER_ARRIVED",
    "ORDER_DELIVERED",
  ]

  let types: $Enums.OrderStatus[] = []

  if (order.status === "ORDER_EXPIRED") {
    types = ["ORDER_PENDING", "ORDER_EXPIRED"]
  } else if (order.status === "ORDER_CANCELLED") {
    // Include up to cancelled stage if provided, then cancelled
    const stage = order.cancelledAtStage
    if (stage && flow.includes(stage as $Enums.OrderStatus)) {
      const idx = flow.indexOf(stage as $Enums.OrderStatus)
      types = [...flow.slice(0, idx + 1), "ORDER_CANCELLED"]
    } else {
      types = ["ORDER_PENDING", "ORDER_CANCELLED"]
    }
  } else if (flow.includes(order.status as $Enums.OrderStatus)) {
    const idx = flow.indexOf(order.status as $Enums.OrderStatus)
    types = flow.slice(0, idx + 1)
  } else {
    // Default to pending-only if unknown status
    types = ["ORDER_PENDING"]
  }

  return types.map((t, i) => ({
    id: `ACT-${orderId}-${i + 1}`,
    orderId,
    performedById: `USER-${150 + i}`,
    activityType: t,
    description: t.replace(/_/g, " "),
    createdAt: addDays(MOCK_ANCHOR_DATE, -3 + i).toISOString(),
  }))
}

export const MockOrders = {
  anchorIso: MOCK_ANCHOR_ISO,
  anchorDate: MOCK_ANCHOR_DATE,
  getAllOrders,
  getRecentOrders,
  getOrderById,
  getOffersForOrder,
  getPaymentsForOrder,
  getActivitiesForOrder,
}
