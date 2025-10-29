import { db } from "@package/db"
import { NextResponse } from "next/server"

import type { EggCategory, EggSize, FarmType, Prisma } from "@package/db"

// Public GET /api/orders
// Query params (mirror marketing filters + id):
// - page, limit
// - productType: CHICKEN | EGG | MILK
// - mode: Order | Contract
// - eggCategory: TABLE_EGGS | HATCHING_EGGS (only when productType=EGG)
// - eggSubType: string (maps to productSubType, only when productType=EGG)
// - eggSize: SMALL | MEDIUM | LARGE | EXTRA_LARGE (only when productType=EGG)
// - id: string (exact)
export async function GET(request: Request) {
  const url = new URL(request.url)
  const page = Math.max(1, Number(url.searchParams.get("page") || 1))
  const limit = Math.min(
    100,
    Math.max(1, Number(url.searchParams.get("limit") || 10))
  )
  const productType = url.searchParams.get("productType") || undefined
  // mode is intentionally ignored for marketing list (one-time orders only)
  const eggCategory = url.searchParams.get("eggCategory") || undefined
  const eggSubType = url.searchParams.get("eggSubType") || undefined
  const eggSize = url.searchParams.get("eggSize") || undefined
  const productSubType = url.searchParams.get("productSubType") || undefined
  const weightRange = url.searchParams.get("weightRange") || undefined
  const province = url.searchParams.get("province") || undefined
  const district = url.searchParams.get("district") || undefined
  const id = url.searchParams.get("id") || undefined

  const now = new Date()
  const where: Prisma.OrderWhereInput = {
    // Marketing visibility: only one-time, active pending orders
    isRecurringOrder: false,
    status: "ORDER_PENDING",
    // Exclude expired pending orders
    NOT: {
      OR: [
        { status: "ORDER_EXPIRED" },
        { AND: [{ status: "ORDER_PENDING" }, { expiresAt: { lte: now } }] },
      ],
    },
  }

  // Filter by id (exact)
  if (id) {
    where.id = id
  }

  // Product type filter
  if (productType && productType !== "ALL") {
    where.productType = { equals: productType as FarmType }
  }

  // Mode filter is ignored for marketing list (always show one-time orders only)

  // Egg-specific filters (apply only if productType is EGG)
  if (productType === "EGG") {
    if (eggCategory && eggCategory !== "ALL") {
      where.eggCategory = { equals: eggCategory as EggCategory }
    }
    if (eggSubType && eggSubType !== "ALL") {
      where.productSubType = eggSubType
    }
    if (eggSize && eggSize !== "ALL") {
      where.eggSize = { equals: eggSize as EggSize }
    }
  }
  // Non-egg subtype
  if (productType && productType !== "EGG") {
    if (productSubType && productSubType !== "ALL") {
      where.productSubType = productSubType
    }
    // Chicken weight range filter
    if (productType === "CHICKEN" && weightRange && weightRange !== "ALL") {
      where.weightRangeInKgPerUnit = weightRange
    }
  }

  // Location filters (case-insensitive exact match)
  if (province) {
    where.deliveryProvince = { equals: province, mode: "insensitive" }
  }
  if (district) {
    where.deliveryDistrict = { equals: district, mode: "insensitive" }
  }

  const skip = (page - 1) * limit

  const totalCount = await db.order.count({ where })
  const records = await db.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip,
    take: limit,
    select: {
      id: true,
      productType: true,
      productSubType: true,
      eggSize: true,
      eggCategory: true,
      quantity: true,
      deliveryDate: true,
      deliveryTimeSlotStart: true,
      deliveryTimeSlotEnd: true,
      deliveryProvince: true,
      deliveryDistrict: true,
      deliveryTehsil: true,
      deliveryLocation: true,
      hasOwnVehicle: true,
      isRecurringOrder: true,
      contractId: true,
      weightRangeInKgPerUnit: true,
      status: true,
      expiresAt: true,
    },
  })

  const totalPages = Math.ceil(totalCount / limit)
  return NextResponse.json({
    orders: records.map((o) => ({
      id: o.id,
      productType: o.productType,
      productSubType: o.productSubType || undefined,
      eggSize: o.eggSize || undefined,
      eggCategory: o.eggCategory || undefined,
      quantity: o.quantity,
      deliveryDate: o.deliveryDate,
      deliveryTimeSlot: {
        startTime: o.deliveryTimeSlotStart,
        endTime: o.deliveryTimeSlotEnd,
      },
      deliveryProvince: o.deliveryProvince,
      deliveryDistrict: o.deliveryDistrict,
      deliveryTehsil: o.deliveryTehsil,
      // keep original link for internal uses while UI shows province/district/tehsil
      deliveryLocation: o.deliveryLocation,
      hasOwnVehicle: o.hasOwnVehicle,
      isRecurringOrder: o.isRecurringOrder,
      contractId: o.contractId,
      weightRangeInKgPerUnit: o.weightRangeInKgPerUnit || undefined,
      status: o.status,
      expiresAt: o.expiresAt || undefined,
    })),
    page,
    limit,
    totalCount,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  })
}
