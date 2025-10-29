import { db } from "@package/db"
import { NextResponse } from "next/server"

import type { EggCategory, EggSize, FarmType, Prisma } from "@package/db"

// Public GET /api/contracts
// Query params (mirror marketing filters + id):
// - page, limit
// - productType: CHICKEN | EGG | MILK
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
  const eggCategory = url.searchParams.get("eggCategory") || undefined
  const eggSubType = url.searchParams.get("eggSubType") || undefined
  const eggSize = url.searchParams.get("eggSize") || undefined
  const productSubType = url.searchParams.get("productSubType") || undefined
  const weightRange = url.searchParams.get("weightRange") || undefined
  const province = url.searchParams.get("province") || undefined
  const district = url.searchParams.get("district") || undefined
  const id = url.searchParams.get("id") || undefined

  const now = new Date()
  const where: Prisma.ContractWhereInput = {
    // Marketing visibility: only active pending contracts, not expired
    status: "CONTRACT_PENDING",
    expiresAt: { gt: now },
  }

  if (id) {
    where.id = id
  }

  // Product type filter
  if (productType && productType !== "ALL") {
    where.productType = productType as FarmType
  }

  // Egg-specific filters (apply only if productType is EGG)
  if (productType === "EGG") {
    if (eggCategory && eggCategory !== "ALL") {
      where.eggCategory = eggCategory as EggCategory
    }
    if (eggSubType && eggSubType !== "ALL") {
      where.productSubType = eggSubType
    }
    if (eggSize && eggSize !== "ALL") {
      where.eggSize = eggSize as EggSize
    }
  }
  // Non-egg subtype
  if (productType && productType !== "EGG") {
    if (productSubType && productSubType !== "ALL") {
      where.productSubType = productSubType
    }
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

  const totalCount = await db.contract.count({ where })
  const records = await db.contract.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip,
    take: limit,
    select: {
      id: true,
      productType: true,
      productSubType: true,
      quantity: true,
      pricePerUnit: true,
      totalContractValue: true,
      status: true,
      deliveryFrequency: true,
      deliveryTimeSlotStart: true,
      deliveryTimeSlotEnd: true,
      deliveryProvince: true,
      deliveryDistrict: true,
      deliveryTehsil: true,
      startDate: true,
      endDate: true,
      hasOwnVehicle: true,
      expiresAt: true,
      eggSize: true,
      eggCategory: true,
      weightRangeInKgPerUnit: true,
    },
  })

  const totalPages = Math.ceil(totalCount / limit)
  return NextResponse.json({
    contracts: records.map((c) => ({
      id: c.id,
      productType: c.productType,
      productSubType: c.productSubType ?? undefined,
      quantity: c.quantity,
      pricePerUnit: c.pricePerUnit ?? undefined,
      totalContractValue: c.totalContractValue ?? undefined,
      status: c.status,
      deliveryFrequency: c.deliveryFrequency,
      timeSlot: {
        startTime: c.deliveryTimeSlotStart,
        endTime: c.deliveryTimeSlotEnd,
      },
      period: { startDate: c.startDate, endDate: c.endDate },
      deliveryProvince: c.deliveryProvince,
      deliveryDistrict: c.deliveryDistrict,
      deliveryTehsil: c.deliveryTehsil,
      hasOwnVehicle: c.hasOwnVehicle,
      expiresAt: c.expiresAt,
      eggSize: c.eggSize,
      eggCategory: c.eggCategory,
      weightRangeInKgPerUnit: c.weightRangeInKgPerUnit,
    })),
    page,
    limit,
    totalCount,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  })
}
