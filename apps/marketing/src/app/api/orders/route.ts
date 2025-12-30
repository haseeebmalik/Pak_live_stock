import { db } from "@package/db"
import { normalizeProvinceToDb } from "@package/utils"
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
    // mode is intentionally ignored for marketing list (one-time orders only)
    const category =
      url.searchParams.get("category") ||
      url.searchParams.get("eggCategory") ||
      undefined
    const eggSize = url.searchParams.get("eggSize") || undefined
    const productSubType = url.searchParams.get("productSubType") || undefined
    const weightRange = url.searchParams.get("weightRange") || undefined
    const province =
      url.searchParams.get("deliveryProvince") ||
      url.searchParams.get("province") ||
      undefined
    const district =
      url.searchParams.get("deliveryDistrict") ||
      url.searchParams.get("district") ||
      undefined
    const id = url.searchParams.get("id") || undefined

    const now = new Date()
    const where: Prisma.OrderWhereInput = {
      isRecurringOrder: false,
      status: "ORDER_PENDING",
      NOT: {
        OR: [
          { status: "ORDER_EXPIRED" },
          { AND: [{ status: "ORDER_PENDING" }, { expiresAt: { lte: now } }] },
          { AND: [{ status: "ORDER_PENDING" }, { deliveryDate: { lt: now } }] },
        ],
      },
    }

    if (id) {
      where.id = id
    }
    if (productType && productType !== "ALL") {
      where.productType = { equals: productType as FarmType }
    }
    if (productType === "EGG") {
      if (category && category !== "ALL") {
        where.eggCategory = { equals: category as EggCategory }
      }
      if (productSubType && productSubType !== "ALL") {
        where.productSubType = productSubType
      }
      if (eggSize && eggSize !== "ALL") {
        where.eggSize = { equals: eggSize as EggSize }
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
      // Convert province filter to proper database format using shared constants
      const dbProvinceValue = normalizeProvinceToDb(province)
      if (dbProvinceValue) {
        where.deliveryProvince = { equals: dbProvinceValue }
      } else {
        // Fallback: use case-insensitive search for any unmapped values
        where.deliveryProvince = { equals: province, mode: "insensitive" }
      }
    }
    if (district) {
      where.deliveryDistrict = { equals: district, mode: "insensitive" }
    }

    const skip = (page - 1) * limit

    const totalCount = await db.order.count({ where })
    const records = await db.order.findMany({
      where,
      orderBy: [
        { isAdminCreated: "asc" }, // Real orders (false) come first
        { createdAt: "desc" }, // Then by most recent
      ],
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
    const res = NextResponse.json({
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
    console.error("Error fetching orders:", err)
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    )
  }
}
