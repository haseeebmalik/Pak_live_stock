/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order, sort-imports, no-nested-ternary, max-lines */
import {
  ActivitySubjectType,
  ActivityType,
  db,
  OfferStatus,
  OrderStatus,
  type Prisma,
} from "@package/db"
import {
  BUYER_SERVICE_FEE,
  SELLER_SERVICE_FEE,
  normalizeProvinceToDb,
  calculateExpirationDate,
} from "@package/utils"
import {
  generatePakistaniName,
  generateRandomLocation,
} from "../../../../../utils/pakistani-names"
import { parseOrderQuantity } from "../../../../../utils/quantity-parser"
import type {
  CreateFakeOrderInput,
  OrdersPaginationInput,
} from "../service/adminOrders.input"
import type { OrderListItem } from "../service/adminOrders.service.types"

class AdminOrdersRepository {
  public async getOrders(data: OrdersPaginationInput) {
    const { page, limit, status, deliveryProvince, dateFrom, dateTo } = data
    const skip = (page - 1) * limit

    const whereClause: Prisma.OrderWhereInput = {}

    if (status) {
      whereClause.status = status
    }

    if (deliveryProvince) {
      // Convert any province format to proper database value using shared constants
      const dbProvinceValue = normalizeProvinceToDb(deliveryProvince)
      if (dbProvinceValue) {
        whereClause.deliveryProvince = dbProvinceValue
      } else {
        // Fallback: use case-insensitive search for any unmapped values
        whereClause.deliveryProvince = {
          mode: "insensitive",
          equals: deliveryProvince,
        }
      }
    }

    // Add date range filtering
    if (dateFrom || dateTo) {
      const dateFilter: Prisma.DateTimeFilter<"Order"> = {}

      if (dateFrom) {
        dateFilter.gte = new Date(dateFrom)
      }

      if (dateTo) {
        // Add 23:59:59 to include the entire end date
        const endDate = new Date(dateTo)
        endDate.setHours(23, 59, 59, 999)
        dateFilter.lte = endDate
      }

      if (Object.keys(dateFilter).length > 0) {
        whereClause.createdAt = dateFilter
      }
    }

    const orders = await db.order.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        status: true,
        buyerId: true,
        createdAt: true,
        pricePerUnit: true,
        quantity: true,
        deliveryProvince: true,
        productType: true,
        totalAmount: true,
        isAdminCreated: true,
        fakeBuyerName: true,
        farmId: true,
        // Denormalized seller fields (available even if farm is deleted)
        sellerId: true,
        sellerName: true,
        farmName: true,
        sellerProvince: true,
        sellerDistrict: true,
        sellerTehsil: true,
        sellerLocation: true,
        sellerPhone: true,
        buyer: {
          select: {
            name: true,
            email: true,
          },
        },
        // Include farm relation but don't rely on it (may be null if deleted)
        farm: {
          select: {
            name: true,
            owner: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        // Include accepted offer to get seller info if farm is deleted
        offers: {
          where: {
            status: OfferStatus.OFFER_ACCEPTED,
          },
          take: 1,
          select: {
            farm: {
              select: {
                ownerId: true,
                owner: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                  },
                },
                name: true,
              },
            },
          },
        },
      },
    })

    return orders.map((order): OrderListItem => {
      // Use denormalized fields from order (available even if farm is deleted)
      // Fallback to farm relation or offer if denormalized fields are not set (for old orders)
      const sellerId =
        order.sellerId ||
        order.farm?.owner?.id ||
        order.offers[0]?.farm?.owner?.id ||
        null
      const sellerName =
        order.sellerName ||
        order.farm?.owner?.name ||
        order.offers[0]?.farm?.owner?.name ||
        null
      const sellerEmail =
        order.farm?.owner?.email || order.offers[0]?.farm?.owner?.email || null
      const farmName =
        order.farmName ||
        order.farm?.name ||
        order.offers[0]?.farm?.name ||
        null

      return {
        id: order.id,
        status: order.status,
        sellerId,
        buyerId: order.buyerId,
        createdAt: order.createdAt,
        pricePerUnit: order.pricePerUnit?.toString() || null,
        quantity: order.quantity,
        deliveryProvince: order.deliveryProvince,
        // Use fake buyer name if order is admin-created, otherwise use real buyer name
        buyerName:
          order.isAdminCreated && order.fakeBuyerName
            ? order.fakeBuyerName
            : order.buyer.name,
        buyerEmail: order.buyer.email,
        sellerName,
        sellerEmail,
        farmName,
        productType: order.productType,
        totalAmount: order.totalAmount?.toString() || null,
        isAdminCreated: order.isAdminCreated,
      }
    })
  }

  public async getTotalOrdersCount(
    data: Pick<
      OrdersPaginationInput,
      "status" | "deliveryProvince" | "dateFrom" | "dateTo"
    >
  ) {
    const { status, deliveryProvince, dateFrom, dateTo } = data

    const whereClause: Prisma.OrderWhereInput = {}

    if (status) {
      whereClause.status = status
    }

    if (deliveryProvince) {
      // Convert any province format to proper database value using shared constants
      const dbProvinceValue = normalizeProvinceToDb(deliveryProvince)
      if (dbProvinceValue) {
        whereClause.deliveryProvince = dbProvinceValue
      } else {
        // Fallback: use case-insensitive search for any unmapped values
        whereClause.deliveryProvince = {
          mode: "insensitive",
          equals: deliveryProvince,
        }
      }
    }

    // Add date range filtering (same logic as getOrders)
    if (dateFrom || dateTo) {
      const dateFilter: Prisma.DateTimeFilter<"Order"> = {}

      if (dateFrom) {
        dateFilter.gte = new Date(dateFrom)
      }

      if (dateTo) {
        // Add 23:59:59 to include the entire end date
        const endDate = new Date(dateTo)
        endDate.setHours(23, 59, 59, 999)
        dateFilter.lte = endDate
      }

      if (Object.keys(dateFilter).length > 0) {
        whereClause.createdAt = dateFilter
      }
    }

    return await db.order.count({
      where: whereClause,
    })
  }

  public async createFakeOrder(data: {
    input: CreateFakeOrderInput
    adminUserId: string
  }) {
    const numberOfOrders = data.input.numberOfOrders
    const orders = []

    // Create multiple orders, each with a unique Pakistani name and location
    for (let i = 0; i < numberOfOrders; i++) {
      // Generate custom order ID with ORD_ prefix
      const orderId = `ORD_${Math.random().toString(36).substring(2, 15)}`

      // Generate a random Pakistani name for the fake buyer (each order gets a different name)
      const fakeBuyerName = generatePakistaniName()

      // Normalize province to database format (e.g., "Punjab" -> "PUNJAB")
      const normalizedProvince =
        normalizeProvinceToDb(data.input.deliveryProvince) ||
        data.input.deliveryProvince

      // Generate random district and tehsil based on normalized province
      const location = generateRandomLocation(normalizedProvince)
      const deliveryDistrict = location?.district || "Unknown District"
      const deliveryTehsil = location?.tehsil || "Unknown Tehsil"

      // Generate Google Maps URL from the randomly assigned district and tehsil
      // Format: https://www.google.com/maps/place/Tehsil,+District,+Province,+Pakistan
      // Use normalized province to ensure consistency
      const address = `${deliveryTehsil}, ${deliveryDistrict}, ${normalizedProvince}, Pakistan`
      const encodedAddress = address.replace(/ /g, "+").replace(/,/g, "%2C")
      const uniqueDeliveryLocation = `https://www.google.com/maps/place/${encodedAddress}`

      // Normalize delivery date to midnight UTC to prevent timezone shift issues
      // This ensures the selected calendar date is preserved regardless of timezone
      // Use UTC methods to ensure consistency regardless of server timezone
      const inputDate = new Date(data.input.deliveryDate)
      const normalizedDeliveryDate = new Date(
        Date.UTC(
          inputDate.getUTCFullYear(),
          inputDate.getUTCMonth(),
          inputDate.getUTCDate(),
          0,
          0,
          0,
          0
        )
      )

      const order = await db.order.create({
        data: {
          id: orderId,
          buyerId: data.adminUserId, // Use admin user ID as buyer
          productType: data.input.productType,
          productSubType: data.input.productSubType,
          quantity: data.input.quantity,
          eggSize: data.input.eggSize,
          eggCategory: data.input.eggCategory,
          weightRangeInKgPerUnit: data.input.weightRangeInKgPerUnit,
          buyerPhone: data.input.buyerPhone,
          deliveryProvince: normalizedProvince,
          deliveryDistrict: deliveryDistrict,
          deliveryTehsil: deliveryTehsil,
          deliveryLocation: uniqueDeliveryLocation,
          deliveryDate: normalizedDeliveryDate,
          deliveryTimeSlotStart: data.input.deliveryTimeSlotStart,
          deliveryTimeSlotEnd: data.input.deliveryTimeSlotEnd,
          hasOwnVehicle: data.input.hasOwnVehicle,
          // Calculate expiration as next calendar day at midnight UTC
          // Globally scalable - works for any timezone without hardcoding
          expiresAt: calculateExpirationDate(normalizedDeliveryDate),
          // Mark as admin-created order
          isAdminCreated: true,
          fakeBuyerName: fakeBuyerName,
        },
        include: {
          buyer: {
            select: {
              id: true,
              name: true,
              phone: true,
              countryCode: true,
            },
          },
        },
      })

      orders.push(order)
    }

    return {
      orders,
      count: orders.length,
    }
  }

  public async getOffersForOrder(orderId: string) {
    const offers = await db.offer.findMany({
      where: {
        orderId,
      },
      include: {
        farm: {
          select: {
            id: true,
            name: true,
            location: true,
            province: true,
            district: true,
            tehsil: true,
            owner: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        offerResponses: {
          select: {
            id: true,
            action: true,
            counterPricePerUnit: true,
            counterTransportOffer: true,
            counterOfferAccepted: true,
            counterOfferRejected: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return offers.map((offer) => ({
      id: offer.id,
      orderId: offer.orderId,
      farmId: offer.farmId,
      farmName: offer.farm?.name || "Unknown Farm",
      farmLocation: offer.farm?.location || null,
      farmProvince: offer.farm?.province || null,
      farmDistrict: offer.farm?.district || null,
      farmTehsil: offer.farm?.tehsil || null,
      sellerId: offer.farm?.owner?.id || null,
      sellerName: offer.farm?.owner?.name || null,
      sellerEmail: offer.farm?.owner?.email || null,
      pricePerUnit: Number(offer.pricePerUnit),
      totalAmount: Number(offer.totalAmount),
      offersTransport: offer.offersTransport,
      status: offer.status,
      offerAttemptNumber: offer.offerAttemptNumber,
      createdAt: offer.createdAt.toISOString(),
      expiresAt: offer.expiresAt?.toISOString() || null,
      offerResponses: offer.offerResponses.map((response) => ({
        id: response.id,
        action: response.action,
        counterPricePerUnit: response.counterPricePerUnit
          ? Number(response.counterPricePerUnit)
          : null,
        counterTransportOffer: response.counterTransportOffer,
        counterOfferAccepted: response.counterOfferAccepted,
        counterOfferRejected: response.counterOfferRejected,
        createdAt: response.createdAt.toISOString(),
      })),
    }))
  }

  /**
   * Simple admin version of offer acceptance - updates all records without complex validations
   * This is a simplified version that doesn't check capacity, doesn't use row locking, etc.
   * Admin can confirm any offer regardless of order status or capacity constraints.
   */
  public async confirmOffer(data: {
    orderId: string
    offerId: string
    adminUserId: string
  }) {
    return db.$transaction(async (tx) => {
      // Get the offer with order and farm details
      const offer = await tx.offer.findUnique({
        where: { id: data.offerId },
        include: {
          order: {
            select: {
              id: true,
              status: true,
              quantity: true,
              productType: true,
              hasOwnVehicle: true,
            },
          },
          farm: {
            select: {
              id: true,
              name: true,
              province: true,
              district: true,
              tehsil: true,
              location: true,
              ownerId: true,
              owner: {
                select: {
                  id: true,
                  name: true,
                  phone: true,
                },
              },
            },
          },
        },
      })

      if (!offer) {
        throw new Error("Offer not found")
      }

      // Verify the offer is for this order
      if (offer.orderId !== data.orderId) {
        throw new Error("Offer does not belong to this order")
      }

      // Get offer price
      const pricePerUnit = Number(offer.pricePerUnit)
      const totalAmount = Number(offer.totalAmount)

      if (!pricePerUnit || pricePerUnit <= 0) {
        throw new Error("Invalid offer price")
      }

      // Compute hasOwnVehicle based on offer transport
      // If seller offers transport, hasOwnVehicle = false, otherwise true
      const hasOwnVehicleValue = !(offer.offersTransport || false)

      // Update the order
      const updatedOrder = await tx.order.update({
        where: { id: data.orderId },
        data: {
          status: OrderStatus.ORDER_CONFIRMED,
          farmId: offer.farmId,
          pricePerUnit: pricePerUnit,
          totalAmount: totalAmount,
          sellerServiceFee: SELLER_SERVICE_FEE,
          buyerServiceFee: BUYER_SERVICE_FEE,
          hasOwnVehicle: hasOwnVehicleValue,
          // Denormalize seller and farm info for resilience when farm is deleted
          sellerId: offer.farm.ownerId,
          sellerName: offer.farm.owner?.name || null,
          farmName: offer.farm.name || null,
          sellerProvince: offer.farm.province,
          sellerDistrict: offer.farm.district,
          sellerTehsil: offer.farm.tehsil,
          sellerLocation: offer.farm.location,
          sellerPhone: offer.farm.owner?.phone || null,
        },
      })

      // Mark offer as ACCEPTED
      await tx.offer.update({
        where: { id: data.offerId },
        data: { status: OfferStatus.OFFER_ACCEPTED },
      })

      // Create activity record
      await tx.activity.create({
        data: {
          subjectType: ActivitySubjectType.ORDER,
          orderId: data.orderId,
          performedById: data.adminUserId,
          activityType: ActivityType.OFFER_ACCEPTED,
          description: "Offer Accepted (Admin)",
          metadata: {
            offerId: data.offerId,
            farmId: offer.farmId,
            pricePerUnit: pricePerUnit,
            totalAmount: totalAmount,
            isCounterOffer: false,
            productType: updatedOrder.productType,
            adminConfirmed: true,
          },
        },
      })

      return {
        order: updatedOrder,
        offer: await tx.offer.findUnique({
          where: { id: data.offerId },
        }),
      }
    })
  }

  /**
   * Simple admin version to confirm order without any offer
   * Updates order status and creates activity record with dummy/default data
   * Used for admin-created orders that don't have offers yet
   */
  public async confirmOrder(data: { orderId: string; adminUserId: string }) {
    return db.$transaction(async (tx) => {
      // Get the order details
      const order = await tx.order.findUnique({
        where: { id: data.orderId },
        select: {
          id: true,
          status: true,
          quantity: true,
          productType: true,
          hasOwnVehicle: true,
          deliveryProvince: true,
        },
      })

      if (!order) {
        throw new Error("Order not found")
      }

      // Parse quantity to calculate default price
      const qtyMatch = order.quantity.match(/\d+[\d,]*/)
      const orderQuantity = qtyMatch
        ? parseInt(qtyMatch[0].replace(/,/g, ""), 10)
        : 100

      // Set default prices (can be adjusted as needed)
      // Using reasonable defaults: 500 per unit for chicken, 200 for eggs, 150 for milk
      const defaultPricePerUnit =
        order.productType === "CHICKEN"
          ? 500
          : order.productType === "EGG"
            ? 200
            : 150

      const defaultTotalAmount = defaultPricePerUnit * orderQuantity

      // Update the order with default values
      // farmId and seller fields remain null since there's no offer
      const updatedOrder = await tx.order.update({
        where: { id: data.orderId },
        data: {
          status: OrderStatus.ORDER_CONFIRMED,
          pricePerUnit: defaultPricePerUnit,
          totalAmount: defaultTotalAmount,
          sellerServiceFee: SELLER_SERVICE_FEE,
          buyerServiceFee: BUYER_SERVICE_FEE,
          // Keep existing hasOwnVehicle value
          // farmId, sellerProvince, sellerDistrict, etc. remain null
        },
      })

      // Create activity record
      await tx.activity.create({
        data: {
          subjectType: ActivitySubjectType.ORDER,
          orderId: data.orderId,
          performedById: data.adminUserId,
          activityType: ActivityType.OFFER_ACCEPTED,
          description: "Order Confirmed (Admin - No Offer)",
          metadata: {
            pricePerUnit: defaultPricePerUnit,
            totalAmount: defaultTotalAmount,
            isCounterOffer: false,
            productType: updatedOrder.productType,
            adminConfirmed: true,
            confirmedWithoutOffer: true,
          },
        },
      })

      return {
        order: updatedOrder,
      }
    })
  }

  /**
   * Admin cancel order: set status to ORDER_CANCELLED, record reason, restore capacity,
   * remove/void delivery-side records (Payment, ReferralEarning, PoultrySale) so lifetime
   * earnings and flock analytics exclude this order.
   */
  public async cancelOrderByAdmin(data: {
    orderId: string
    adminUserId: string
    reasonCategory: string
    additionalContext?: string | null
  }) {
    const { orderId, adminUserId, reasonCategory, additionalContext } = data

    return db.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        select: {
          id: true,
          status: true,
          farmId: true,
          quantity: true,
          productType: true,
          farm: {
            select: {
              id: true,
              capacityMode: true,
              availableSellingCapacity: true,
              availableDailyCapacity: true,
            },
          },
        },
      })

      if (!order) {
        throw new Error("Order not found")
      }

      if (order.status === OrderStatus.ORDER_CANCELLED) {
        throw new Error("Order is already cancelled")
      }

      if (
        order.status === OrderStatus.ORDER_PENDING ||
        order.status === OrderStatus.ORDER_EXPIRED
      ) {
        throw new Error(
          "Order cannot be cancelled by admin in pending or expired status. Use buyer cancel or leave as is."
        )
      }

      if (order.status === OrderStatus.ORDER_DELIVERED) {
        throw new Error(
          "Delivered orders cannot be cancelled by admin. Cancellation is only allowed for confirmed or later stages before delivery."
        )
      }

      // Update order status to cancelled
      await tx.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.ORDER_CANCELLED },
      })

      // Create cancellation record (cancelledByID = admin)
      await tx.orderCancellation.create({
        data: {
          orderId,
          cancelledByID: adminUserId,
          reasonCategory,
          additionalContext: additionalContext ?? null,
          isAutomatic: false,
        },
      })

      // Create activity record
      await tx.activity.create({
        data: {
          subjectType: ActivitySubjectType.ORDER,
          orderId,
          performedById: adminUserId,
          activityType: ActivityType.ORDER_CANCELLED,
          description: reasonCategory,
          metadata: {
            reasonCategory,
            additionalContext: additionalContext ?? undefined,
            adminCancelled: true,
          },
        },
      })

      // Restore farm capacity and clean up records only when order had a farm (was confirmed via offer)
      if (order.farmId && order.farm) {
        const requiredQuantity = parseOrderQuantity(order.quantity)
        if (requiredQuantity > 0) {
          const farm = order.farm
          if (farm.capacityMode === "ONE_TIME") {
            await tx.farm.update({
              where: { id: order.farmId! },
              data: {
                availableSellingCapacity: { increment: requiredQuantity },
              },
            })
          } else {
            await tx.farm.update({
              where: { id: order.farmId! },
              data: {
                availableDailyCapacity: { increment: requiredQuantity },
              },
            })
          }

          // Record capacity restore in history
          const farmAfter = await tx.farm.findUnique({
            where: { id: order.farmId! },
            select: {
              availableSellingCapacity: true,
              availableDailyCapacity: true,
              totalDailyCapacity: true,
            },
          })
          if (farmAfter) {
            await tx.farmCapacityUpdate.create({
              data: {
                farmId: order.farmId!,
                updatedBy: adminUserId,
                previousAvailableSellingCapacity:
                  farm.capacityMode === "ONE_TIME"
                    ? Number(farm.availableSellingCapacity) - requiredQuantity
                    : null,
                previousAvailableDailyCapacity:
                  farm.capacityMode !== "ONE_TIME"
                    ? Number(farm.availableDailyCapacity) - requiredQuantity
                    : null,
                previousTotalDailyCapacity:
                  farm.capacityMode !== "ONE_TIME"
                    ? farmAfter.totalDailyCapacity
                    : null,
                newAvailableSellingCapacity:
                  farm.capacityMode === "ONE_TIME"
                    ? Number(farmAfter.availableSellingCapacity)
                    : null,
                newAvailableDailyCapacity:
                  farm.capacityMode !== "ONE_TIME"
                    ? Number(farmAfter.availableDailyCapacity)
                    : null,
                newTotalDailyCapacity: farmAfter.totalDailyCapacity,
                updateReason: `Order ${orderId} cancelled by admin - capacity restored by ${requiredQuantity}`,
                updateType: "ORDER_CANCELLED_RESTORE",
              },
            })
          }
        }

        // CHICKEN: Delete PoultrySale for this order so flock revenue/profit excludes it
        if (order.productType === "CHICKEN") {
          await tx.poultrySale.deleteMany({
            where: { orderId },
          })
        }
      }

      return { success: true }
    })
  }
}

export const adminOrdersRepository = new AdminOrdersRepository()
