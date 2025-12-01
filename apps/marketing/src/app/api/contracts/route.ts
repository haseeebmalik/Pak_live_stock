import { db } from "@package/db"
import { NextResponse } from "next/server"

import type { EggCategory, EggSize, FarmType, Prisma } from "@package/db"
// Removed: import { getAllowedOrigin, isOriginAllowed } from '@package/utils/src/functions/corsUtils';

// Force dynamic rendering to prevent build-time analysis
export const dynamic = "force-dynamic"

// export async function OPTIONS(request: Request) {
//   return new NextResponse(null, {
//     status: 204,
//     headers: {
//       "Access-Control-Allow-Origin": "*",
//       "Access-Control-Allow-Methods": "GET, OPTIONS",
//       "Access-Control-Allow-Headers": "Content-Type, Authorization",
//       "Vary": "Origin",
//     },
//   });
// }

export async function GET(request: Request) {
  try {
    // Removed all CORS origin checks
    const url = new URL(request.url)
    const page = Math.max(1, Number(url.searchParams.get("page") || 1))
    const limit = Math.min(
      100,
      Math.max(1, Number(url.searchParams.get("limit") || 10))
    )
    const productType = url.searchParams.get("productType") || undefined
    const category =
      url.searchParams.get("category") ||
      url.searchParams.get("eggCategory") ||
      undefined
    const eggSize = url.searchParams.get("eggSize") || undefined
    const productSubType = url.searchParams.get("productSubType") || undefined
    const weightRange = url.searchParams.get("weightRange") || undefined
    const province = url.searchParams.get("province") || undefined
    const district = url.searchParams.get("district") || undefined
    const id = url.searchParams.get("id") || undefined

    const now = new Date()
    const where: Prisma.ContractWhereInput = {
      status: "CONTRACT_PENDING",
      expiresAt: { gt: now },
    }
    if (id) {
      where.id = id
    }
    if (productType && productType !== "ALL") {
      where.productType = productType as FarmType
    }
    if (productType === "EGG") {
      if (category && category !== "ALL") {
        where.eggCategory = category as EggCategory
      }
      if (productSubType && productSubType !== "ALL") {
        where.productSubType = productSubType
      }
      if (eggSize && eggSize !== "ALL") {
        where.eggSize = eggSize as EggSize
      }
    }
    if (productType && productType !== "EGG") {
      if (productSubType && productSubType !== "ALL") {
        where.productSubType = productSubType
      }
      if (productType === "CHICKEN" && weightRange && weightRange !== "ALL") {
        where.weightRangeInKgPerUnit = weightRange
      }
    }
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
    const res = NextResponse.json({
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
    res.headers.set("Access-Control-Allow-Origin", "*")
    res.headers.set("Access-Control-Allow-Methods", "GET, OPTIONS")
    res.headers.set(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization"
    )
    res.headers.set("Vary", "Origin")
    res.headers.set(
      "Cache-Control",
      "public, max-age=30, stale-while-revalidate=60"
    )
    return res
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Error fetching contracts:", err)
    return NextResponse.json(
      { error: "Failed to fetch contracts" },
      { status: 500 }
    )
  }
}
