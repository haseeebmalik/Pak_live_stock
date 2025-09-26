/*
Centralized mock data for Orders and related entities
Keeps a single time anchor for deterministic dates across components.
*/

import type { $Enums } from "@package/db"

// Singleton mock time anchor (moves with current day at 12:00 UTC)
// Keeps determinism within a single session while staying fresh day-to-day
function getTodayNoonUtc(): Date {
  const now = new Date()
  return new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      12,
      0,
      0,
      0
    )
  )
}

export const MOCK_ANCHOR_DATE = getTodayNoonUtc()
export const MOCK_ANCHOR_ISO = MOCK_ANCHOR_DATE.toISOString()

// Helpers
const msInDay = 24 * 60 * 60 * 1000
export function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * msInDay)
}
export function ymd(date: Date) {
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, "0")
  const d = String(date.getUTCDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}
export function ymdHm(date: Date) {
  const h = String(date.getUTCHours()).padStart(2, "0")
  const m = String(date.getUTCMinutes()).padStart(2, "0")
  return `${ymd(date)} ${h}:${m}`
}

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
  bidsCount?: number
  expiresAt?: string
  // Raw ISO for real-time comparison
  expiresAtIso?: string
  // When true, this order is contract-generated and should be hidden from independent orders lists
  isRecurringOrder?: boolean
}

export type OrderDetails = OrderListItem & {
  deliveryAddress: string
  specialRequirements?: string
  offersCount?: number
  negotiationsCount?: number
  hasBids?: boolean
  cancellationReason?: string
  cancelledBy?: "BUYER" | "SELLER" | "SYSTEM"
  cancelledAtStage?: $Enums.OrderStatus
  whatsappLocationLink?: string
  driverName?: string
  driverPhone?: string
  vehicleNumber?: string
  deliveredAt?: string
  hasReview?: boolean
}

// Build a comprehensive set covering all order statuses
const base = MOCK_ANCHOR_DATE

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
    bidsCount: 4,
    hasBids: true,
    expiresAt: addDays(base, -1).toISOString().slice(0, 16) + ":00Z",
    deliveryAddress: "123 Main Street, Lahore, Punjab, Pakistan",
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
    bidsCount: 2,
    hasBids: true,
    expiresAt: addDays(base, 2).toISOString().slice(0, 16) + ":00Z",
    deliveryAddress: "456 Business Ave, Karachi, Sindh, Pakistan",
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
    bidsCount: 1,
    deliveryAddress: "456 Business Ave, Karachi, Sindh, Pakistan",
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
    hasOwnVehicle: true,
    deliveryTimeSlot: { startTime: "08:00", endTime: "10:00", timezone: "PKT" },
    deliveryAddress: "House 12, F-8, Islamabad, Pakistan",
    whatsappLocationLink: "https://wa.me/923001234567",
    driverName: "Ahmad Ali",
    driverPhone: "+92-300-1234567",
    vehicleNumber: "LEA-1234",
  },
  {
    id: "ORD-1019",
    productType: "EGG",
    subtype: "POULTRY",
    quantity: "1,000 dozen",
    totalAmount: "PKR 200,000",
    pricePerUnit: 200,
    status: "ORDER_DELIVERED",
    createdAt: addDays(base, -6).toISOString(),
    deliveryDate: ymd(addDays(base, -1)),
    hasOwnVehicle: false,
    deliveryTimeSlot: { startTime: "10:00", endTime: "12:00", timezone: "PKT" },
    deliveredAt: addDays(base, -0).toISOString(),
    deliveryAddress: "789 Market St, Islamabad, Pakistan",
    hasReview: false,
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
    deliveryTimeSlot: { startTime: "08:00", endTime: "10:00", timezone: "PKT" },
    expiresAt: addDays(base, -1).toISOString(),
    cancellationReason: "Seller unable to fulfill due to supply constraints.",
    cancelledBy: "SELLER",
    cancelledAtStage: "ORDER_CONFIRMED",
    deliveryAddress: "123 Main Street, Lahore, Punjab, Pakistan",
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
    bidsCount: 0,
    expiresAt: addDays(base, -7).toISOString(),
    deliveryAddress: "Lahore, Pakistan",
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
    bidsCount: 3,
    deliveryAddress: "Rawalpindi, Pakistan",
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
    deliveryAddress: "Karachi, Pakistan",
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
  const totalAmountStr = `PKR ${(200000 + i * 10000).toLocaleString()}`
  const { value: qtyVal } = parseQuantity(qtyStr)
  const amtVal = parseAmount(totalAmountStr)
  const ppu = qtyVal > 0 ? Math.round(amtVal / qtyVal) : undefined
  return {
    id: `ORD-${idNum}`,
    productType: (["CHICKEN", "EGG", "MILK"] as $Enums.FarmType[])[i % 3],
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
    bidsCount: i % 4,
    expiresAt: addDays(created, 1).toISOString(),
    deliveryAddress: "Pakistan",
    isRecurringOrder: i % 5 === 0,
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
    bidsCount: o.bidsCount,
    expiresAt: o.expiresAt ? ymdHm(new Date(o.expiresAt)) : undefined,
    expiresAtIso: o.expiresAt,
    isRecurringOrder: o.isRecurringOrder,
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

// Optional: mock bids and related entities (minimal surface for UI usage)
export type Bid = {
  id: string
  orderId: string
  farmId: string
  farmName: string
  farmRating: number
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
  status: $Enums.BidStatus
  bidAttemptNumber: number
  createdAt: string
  expiresAt: string
}

export function getBidsForOrder(orderId: string): Bid[] {
  // Get the order to check its expiration
  const order = getOrderById(orderId)
  const orderExpiresAt = order?.expiresAt ? new Date(order.expiresAt) : null

  const baseExp = addDays(MOCK_ANCHOR_DATE, 1)
  const farms = [
    { id: "FARM-101", name: "Al-Noor Poultry Farm", rating: 4.8 },
    { id: "FARM-102", name: "Green Valley Farms", rating: 4.6 },
    { id: "FARM-103", name: "Pak Fresh Agro", rating: 4.4 },
    { id: "FARM-104", name: "Sunrise Dairy", rating: 4.2 },
    { id: "FARM-105", name: "Capital Layers", rating: 4.0 },
    { id: "FARM-106", name: "Punjab Poultry", rating: 3.9 },
  ]
  const statuses: $Enums.BidStatus[] = [
    "BID_PENDING",
    "BID_ACCEPTED",
    "BID_REJECTED",
    "BID_COUNTERED",
    "BID_WITHDRAWN",
    "BID_EXPIRED",
  ]
  return farms.map((f, i) => {
    // Bid expires at the earlier of: bid natural expiry OR order expiry
    const bidNaturalExpiry = baseExp
    const effectiveExpiry =
      orderExpiresAt && orderExpiresAt < bidNaturalExpiry
        ? orderExpiresAt
        : bidNaturalExpiry

    return {
      id: `BID-${orderId}-${i + 1}`,
      orderId,
      farmId: f.id,
      farmName: f.name,
      farmRating: f.rating,
      pricePerUnit: 520 + i * 7,
      totalAmount: 260000 + i * 12500,
      offersTransport: i % 2 === 0,
      status: statuses[i % statuses.length],
      bidAttemptNumber: (i % 3) + 1,
      createdAt: addDays(MOCK_ANCHOR_DATE, 0 - (i % 2)).toISOString(),
      expiresAt: effectiveExpiry.toISOString(),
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
    "PENDING",
    "PROCESSING",
    "COMPLETED",
    "FAILED",
    "REFUNDED",
  ]
  return statuses.map((s, i) => ({
    id: `PAY-${orderId}-${i + 1}`,
    orderId,
    amount: 250000 + i * 10000,
    commission: 5000 + i * 500,
    status: s,
    paymentMethod: i % 2 === 0 ? "BANK_TRANSFER" : "CASH_ON_DELIVERY",
    transactionId: s === "COMPLETED" ? `TX-${orderId}-${i + 1}` : undefined,
    processedAt:
      s === "COMPLETED"
        ? addDays(MOCK_ANCHOR_DATE, 1).toISOString()
        : undefined,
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
  getBidsForOrder,
  getPaymentsForOrder,
  getActivitiesForOrder,
}
