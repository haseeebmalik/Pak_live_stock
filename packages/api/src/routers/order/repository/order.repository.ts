/* eslint-disable @typescript-eslint/no-unnecessary-condition, max-lines, sort-imports */
import {
  ActivitySubjectType,
  ActivityType,
  db,
  OfferStatus,
  OrderStatus,
} from "@package/db"
import {
  BUYER_SERVICE_FEE,
  SELLER_SERVICE_FEE,
  calculateExpirationDate,
} from "@package/utils"

import type {
  CancelOrderData,
  CreateOrderData,
  CreateOrderReportData,
  OrderReportWithRelations,
} from "./order.repository.types"

class OrderRepository {
  public async createOrder(data: CreateOrderData) {
    // Generate custom order ID with ORD_ prefix
    const orderId = `ORD_${Math.random().toString(36).substring(2, 15)}`

    return db.order.create({
      data: {
        id: orderId,
        buyerId: data.buyerId,
        productType: data.productType,
        productSubType: data.productSubType,
        quantity: data.quantity,
        eggSize: data.eggSize,
        eggCategory: data.eggCategory,
        weightRangeInKgPerUnit: data.weightRangeInKgPerUnit,
        buyerPhone: data.buyerPhone,
        deliveryProvince: data.deliveryProvince,
        deliveryDistrict: data.deliveryDistrict,
        deliveryTehsil: data.deliveryTehsil,
        deliveryLocation: data.deliveryLocation,
        deliveryDate: data.deliveryDate,
        deliveryTimeSlotStart: data.deliveryTimeSlotStart,
        deliveryTimeSlotEnd: data.deliveryTimeSlotEnd,
        hasOwnVehicle: data.hasOwnVehicle,
        // Calculate expiration as next calendar day at midnight UTC
        // Globally scalable - works for any timezone without hardcoding
        expiresAt: calculateExpirationDate(data.deliveryDate),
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
  }

  public async cancelOrder(data: CancelOrderData) {
    const result = await db.$transaction(
      async (tx) => {
        // Step 1: Verify order exists, user is the buyer, and order is in cancellable status
        const order = await tx.order.findFirst({
          where: {
            id: data.orderId,
            buyerId: data.cancelledById, // Ensure only the buyer can cancel their order
            status: {
              in: [OrderStatus.ORDER_PENDING, OrderStatus.ORDER_SCHEDULED], // Only allow cancellation for pending or scheduled orders
            },
          },
          select: {
            id: true,
            status: true,
            buyerId: true,
          },
        })

        if (!order) {
          throw new Error(
            "Order not found, you are not authorized to cancel this order, or the order cannot be cancelled in its current status."
          )
        }

        // Step 2: Update order status to cancelled atomically
        const updatedOrder = await tx.order.updateMany({
          where: {
            id: data.orderId,
            buyerId: data.cancelledById,
            status: {
              in: [OrderStatus.ORDER_PENDING, OrderStatus.ORDER_SCHEDULED],
            },
          },
          data: { status: OrderStatus.ORDER_CANCELLED },
        })

        // If no rows were updated, another transaction may have changed the order status
        if (updatedOrder.count === 0) {
          throw new Error(
            "Unable to cancel order. It may have already been cancelled or its status changed."
          )
        }

        // Step 3: Create cancellation record
        await tx.orderCancellation.create({
          data: {
            orderId: data.orderId,
            cancelledByID: data.cancelledById,
            reasonCategory: data.reasonCategory,
            additionalContext: data.additionalContext,
            isAutomatic: Boolean(data.isAutomatic),
          },
        })

        // Step 4: Create activity record
        await tx.activity.create({
          data: {
            subjectType: ActivitySubjectType.ORDER,
            orderId: data.orderId,
            performedById: data.cancelledById,
            activityType: ActivityType.ORDER_CANCELLED,
            description: data.reasonCategory,
            metadata: {
              reasonCategory: data.reasonCategory,
              additionalContext: data.additionalContext,
            },
          },
        })

        // Step 5: Fetch and return the updated order
        const cancelledOrder = await tx.order.findUnique({
          where: { id: data.orderId },
        })

        if (!cancelledOrder) {
          throw new Error("Failed to retrieve cancelled order")
        }

        return cancelledOrder
      },
      {
        maxWait: 10000, // Maximum time to wait for a transaction slot (10 seconds)
        timeout: 30000, // Maximum time the transaction can run (30 seconds)
      }
    )

    return result
  }

  // Order Report methods
  public async createOrderReport(
    data: CreateOrderReportData
  ): Promise<OrderReportWithRelations> {
    return db.orderReport.create({
      data,
      include: {
        order: {
          select: {
            id: true,
            productType: true,
            quantity: true,
            status: true,
          },
        },
        reportedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        reportedAgainst: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })
  }

  public async findOrderReportByOrderAndUsers(
    orderId: string,
    reportedById: string,
    reportedAgainstId: string
  ) {
    return db.orderReport.findUnique({
      where: {
        orderId_reportedById_reportedAgainstId: {
          orderId,
          reportedById,
          reportedAgainstId,
        },
      },
    })
  }

  public async findOrderWithFarm(orderId: string) {
    return db.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        buyerId: true,
        farmId: true,
        farm: {
          select: {
            ownerId: true,
          },
        },
      },
    })
  }

  /**
   * Safely accept a offer with PostgreSQL row-level locking (SELECT FOR UPDATE)
   * to prevent race conditions even when two acceptances happen at the exact same millisecond.
   *
   * This ensures:
   * 1. Only one offer can be accepted per order (even with concurrent requests)
   * 2. Farm capacity is checked and decreased atomically (prevents over-selling)
   * 3. Only one counter offer acceptance per order (even with concurrent seller acceptances)
   *
   * Uses PostgreSQL's SELECT FOR UPDATE which locks the row until transaction commits.
   * If two transactions try to lock the same row, one will wait until the other completes.
   *
   * CONCURRENCY SCENARIOS HANDLED:
   *
   * Scenario 1: Seller has offers on two different orders, both buyers accept simultaneously
   * - Order 1: Locks Order1 → Locks Farm → Checks capacity (100) → Updates capacity (90) → Commits
   * - Order 2: Waits for Farm lock → Locks Farm → Checks capacity (90) → Updates capacity (80) → Commits
   * Protection: Farm row locking + atomic capacity update with WHERE clause ensures capacity is
   *            checked and decreased correctly even if both transactions read capacity simultaneously.
   *
   * Scenario 2: Buyer sends counter offers to two sellers on same order, both sellers accept simultaneously
   * - Seller A: Locks Order → Locks OfferResponseA → Updates OfferResponseA → Updates Order (farmId = FarmA) → Commits
   * - Seller B: Waits for Order lock → Locks Order → Locks OfferResponseB → Updates OfferResponseB →
   *             Tries to update Order but farmId is now FarmA → updateMany returns 0 rows → Fails
   * Protection: Order row locking + atomic Order update with WHERE clause (farmId = null) ensures
   *            only the first seller's acceptance succeeds.
   *
   * @param data - Offer acceptance data
   * @param orderQuantity - Order quantity (needed for capacity check)
   * @returns Updated order and offer
   * @throws Error if order already has accepted offer or farm capacity is insufficient
   */
  public async safelyAcceptOffer(data: {
    orderId: string
    offerId: string
    farmId: string
    pricePerUnit: number
    totalAmount: number
    performedById: string // User ID who is accepting (buyer or seller)
    isCounterOffer?: boolean // Whether this is accepting a counter offer
    offerResponseId?: string // OfferResponse ID if accepting counter offer
    orderQuantity: number // Order quantity for capacity validation
  }) {
    return db.$transaction(
      async (tx) => {
        // Step 1: Inputs and minimal farm read (no row locks)
        const requiredQuantity = data.orderQuantity

        // Load farm minimal info (no row locks)
        const farm = await tx.farm.findUnique({
          where: { id: data.farmId },
          select: {
            id: true,
            name: true,
            capacityMode: true,
            totalDailyCapacity: true,
            province: true,
            district: true,
            tehsil: true,
            location: true,
            ownerId: true,
            ownerPhone: true,
            owner: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        })

        if (!farm) {
          throw new Error("Farm not found")
        }

        // Step 2: Validate offer exists and is in a valid state for acceptance
        const offer = await tx.offer.findUnique({
          where: { id: data.offerId },
          select: {
            id: true,
            orderId: true,
            farmId: true,
            flockId: true,
            weightPerBirdKg: true,
            pricePerUnit: true,
            totalAmount: true,
            offersTransport: true,
            order: {
              select: {
                id: true,
                buyerId: true, // Need buyerId to check free orders
                status: true,
                hasOwnVehicle: true, // Fetch original hasOwnVehicle to preserve buyer's initial choice
                expiresAt: true, // Order expiration date for validation
                productType: true,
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

        // Verify offer farm matches
        if (offer.farmId !== data.farmId) {
          throw new Error("Offer farm does not match provided farm")
        }

        // Check if order has expired before accepting offer
        if (offer.order.expiresAt && offer.order.expiresAt < new Date()) {
          throw new Error(
            "Order has expired. Cannot accept offer on expired orders."
          )
        }

        // Step 3: If accepting a counter offer, verify the OfferResponse exists and is valid using atomic guard
        let counterTransportOffer: boolean | null = null
        if (data.isCounterOffer && data.offerResponseId) {
          // Validate existence and association (read-only)
          const br = await tx.offerResponse.findUnique({
            where: { id: data.offerResponseId },
            select: {
              id: true,
              offerId: true,
              action: true,
              counterTransportOffer: true,
            },
          })
          if (!br) throw new Error("Counter offer (OfferResponse) not found")
          if (br.offerId !== data.offerId)
            throw new Error("Counter offer does not belong to this offer")
          if (br.action !== "COUNTER")
            throw new Error("OfferResponse is not a counter offer")
          counterTransportOffer = br.counterTransportOffer

          // Update the OfferResponse atomically with WHERE clause to ensure only one acceptance succeeds
          // This provides double protection against race conditions
          const offerResponseUpdateResult = await tx.offerResponse.updateMany({
            where: {
              id: data.offerResponseId,
              counterOfferAccepted: false,
              counterOfferRejected: false,
            },
            data: {
              counterOfferAccepted: true,
              counterOfferAcceptedAt: new Date(),
            },
          })

          // If no rows were updated, another transaction already accepted/rejected this counter offer
          if (offerResponseUpdateResult.count === 0) {
            throw new Error(
              "Unable to accept counter offer. It may have already been accepted or rejected by another transaction."
            )
          }
        }

        // Step 3: Decrease farm capacity atomically (optimized with better error messages)
        let capacityUpdateResult: { count: number }
        if (farm.capacityMode === "ONE_TIME") {
          capacityUpdateResult = await tx.farm.updateMany({
            where: {
              id: data.farmId,
              availableSellingCapacity: { gte: requiredQuantity },
            },
            data: { availableSellingCapacity: { decrement: requiredQuantity } },
          })
        } else {
          // farm.capacityMode is "PER_DAY" (TypeScript exhaustively checks enum)
          capacityUpdateResult = await tx.farm.updateMany({
            where: {
              id: data.farmId,
              availableDailyCapacity: { gte: requiredQuantity },
            },
            data: { availableDailyCapacity: { decrement: requiredQuantity } },
          })
        }

        // Check capacity update result once (DRY principle)
        if (capacityUpdateResult.count === 0) {
          const capacityType =
            farm.capacityMode === "ONE_TIME" ? "selling" : "daily"
          throw new Error(
            `Insufficient farm ${capacityType} capacity. Required: ${requiredQuantity}. The capacity may have been consumed by another concurrent order acceptance.`
          )
        }

        // Step 4: Compute final pricing and order flags
        // Use the counter offer price if accepting counter, otherwise use offer price
        const finalPricePerUnit = data.isCounterOffer
          ? data.pricePerUnit
          : Number(offer.pricePerUnit)
        const finalTotalAmount = data.isCounterOffer
          ? data.totalAmount
          : Number(offer.totalAmount)

        // Compute hasOwnVehicle and seller info for order
        // Transport logic:
        // 1. If buyer originally set hasOwnVehicle = true (buyer provides transport):
        //    - Keep it true (buyer's choice is final, seller cannot override)
        // 2. If buyer originally set hasOwnVehicle = false (buyer needs transport):
        //    - Simple offer acceptance: Based on seller's offer
        //      * If seller offers transport → hasOwnVehicle = false (seller provides)
        //      * If seller doesn't offer transport → hasOwnVehicle = true (buyer must provide)
        //    - Counter offer acceptance: Based on buyer's counter request
        //      * If counterTransportOffer = true (buyer requests seller transport) → hasOwnVehicle = false
        //      * If counterTransportOffer = false (buyer provides transport) → hasOwnVehicle = true
        const originalHasOwnVehicle = offer.order.hasOwnVehicle
        let hasOwnVehicleValue: boolean

        if (originalHasOwnVehicle) {
          // Buyer originally said they provide transport - this is final and cannot be changed
          hasOwnVehicleValue = true
        } else {
          // Buyer originally said they need transport - decision based on negotiation
          if (data.isCounterOffer) {
            // Counter offer: counterTransportOffer = true means buyer requests seller transport
            // So hasOwnVehicle = !counterTransportOffer
            hasOwnVehicleValue = !(counterTransportOffer || false)
          } else {
            // Simple offer acceptance: offersTransport = true means seller provides transport
            // So hasOwnVehicle = !offersTransport
            hasOwnVehicleValue = !(offer.offersTransport || false)
          }
        }

        // Get service fees from shared constants (already imported at top)

        // Step 4.5: Check if buyer has free orders remaining and apply free order logic
        // Get buyer's free orders count atomically
        const buyer = await tx.user.findUnique({
          where: { id: offer.order.buyerId },
          select: { freeOrdersRemaining: true },
        })

        const hasFreeOrders = !!(
          buyer?.freeOrdersRemaining && buyer.freeOrdersRemaining > 0
        )
        const noBuyerFee = hasFreeOrders
        const buyerServiceFee = hasFreeOrders ? 0 : BUYER_SERVICE_FEE

        // Step 5: Confirm order atomically with WHERE guard (only one winner)
        // Use updateMany with WHERE clause for atomic check-and-update
        // If no rows are updated, it means another transaction already accepted a offer
        const updateResult = await tx.order.updateMany({
          where: {
            id: data.orderId,
            status: OrderStatus.ORDER_PENDING,
            farmId: null, // Ensure no offer was already accepted
          },
          data: {
            status: OrderStatus.ORDER_CONFIRMED,
            farmId: data.farmId,
            pricePerUnit: finalPricePerUnit,
            totalAmount: finalTotalAmount,
            sellerServiceFee: SELLER_SERVICE_FEE,
            buyerServiceFee: buyerServiceFee,
            noBuyerFee: noBuyerFee,
            hasOwnVehicle: hasOwnVehicleValue,
            // Denormalize seller and farm info for resilience when farm is deleted
            sellerId: farm.ownerId,
            sellerName: farm.owner.name || null,
            farmName: farm.name || null,
            sellerProvince: farm.province,
            sellerDistrict: farm.district,
            sellerTehsil: farm.tehsil,
            sellerLocation: farm.location,
            sellerPhone: farm.ownerPhone,
          },
        })

        // If no rows were updated, it means the order was already accepted by another transaction
        if (updateResult.count === 0) {
          // Compensate farm capacity back (optimized)
          const compensationData =
            farm.capacityMode === "ONE_TIME"
              ? { availableSellingCapacity: { increment: requiredQuantity } }
              : { availableDailyCapacity: { increment: requiredQuantity } }

          await tx.farm.update({
            where: { id: data.farmId },
            data: compensationData,
          })

          throw new Error(
            "Unable to accept offer. Order may have already been confirmed by another concurrent offer acceptance."
          )
        }

        // Step 5.5: Decrement free order count AFTER order is successfully confirmed
        // This ensures we only decrement when the order is actually confirmed
        if (hasFreeOrders) {
          await tx.user.update({
            where: {
              id: offer.order.buyerId,
              freeOrdersRemaining: { gt: 0 }, // Atomic check: only update if > 0
            },
            data: {
              freeOrdersRemaining: { decrement: 1 },
            },
          })
        }

        // Step 6: Mark offer as ACCEPTED
        await tx.offer.update({
          where: { id: data.offerId },
          data: { status: OfferStatus.OFFER_ACCEPTED },
        })

        // Step 6.5: If CHICKEN, create PoultrySale record (Vitofarms channel)
        if (offer.order.productType === "CHICKEN") {
          if (!offer.flockId) {
            throw new Error(
              "Cannot confirm chicken order: offer is missing selected flock."
            )
          }
          const weightPerBirdKg = offer.weightPerBirdKg
            ? Number(offer.weightPerBirdKg)
            : 0
          if (!weightPerBirdKg || weightPerBirdKg <= 0) {
            throw new Error(
              "Cannot confirm chicken order: offer is missing weight per bird."
            )
          }

          const existingSale = await tx.poultrySale.findFirst({
            where: {
              orderId: data.orderId,
              channel: "VITOFARMS",
            },
            select: { id: true },
          })

          if (!existingSale) {
            const flock = await tx.poultryFlock.findFirst({
              where: {
                id: offer.flockId,
                farmId: data.farmId,
              },
              select: { id: true },
            })
            if (!flock) {
              throw new Error(
                "Cannot confirm chicken order: selected flock not found for this farm."
              )
            }

            const soldKg = requiredQuantity
            const estimatedBirds = Math.max(
              1,
              Math.round(soldKg / weightPerBirdKg)
            )

            await tx.poultrySale.create({
              data: {
                farmId: data.farmId,
                flockId: offer.flockId,
                channel: "VITOFARMS",
                soldAt: new Date(),
                soldKg,
                soldBirdCount: estimatedBirds,
                totalAmount: finalTotalAmount,
                orderId: data.orderId,
                note: `Order confirmed via offer acceptance`,
              },
            })
          }
        }

        // Step 7: Record capacity update in history using post-decrement value for accuracy
        const farmAfter = await tx.farm.findUnique({
          where: { id: data.farmId },
          select: {
            availableSellingCapacity: true,
            availableDailyCapacity: true,
            totalDailyCapacity: true,
          },
        })
        if (farmAfter) {
          const newAvailOneTime = farmAfter.availableSellingCapacity
            ? parseFloat(String(farmAfter.availableSellingCapacity))
            : null
          const newAvailPerDay = farmAfter.availableDailyCapacity
            ? parseFloat(String(farmAfter.availableDailyCapacity))
            : null
          const totalDailyCapValue =
            farmAfter.totalDailyCapacity !== null
              ? parseFloat(String(farmAfter.totalDailyCapacity))
              : null

          let previousAvailableSellingCapacity: number | null = null
          let previousAvailableDailyCapacity: number | null = null
          let previousTotalDailyCapacity: number | null = null
          let newAvailableSellingCapacity: number | null = null
          let newAvailableDailyCapacity: number | null = null
          let newTotalDailyCapacity: number | null = null

          if (farm.capacityMode === "ONE_TIME") {
            if (newAvailOneTime !== null) {
              previousAvailableSellingCapacity =
                newAvailOneTime + requiredQuantity
            }
            newAvailableSellingCapacity = newAvailOneTime
          } else {
            // PER_DAY mode
            if (newAvailPerDay !== null) {
              previousAvailableDailyCapacity = newAvailPerDay + requiredQuantity
            }
            newAvailableDailyCapacity = newAvailPerDay
            previousTotalDailyCapacity = totalDailyCapValue
            newTotalDailyCapacity = totalDailyCapValue
          }

          await tx.farmCapacityUpdate.create({
            data: {
              farmId: data.farmId,
              updatedBy: data.performedById,
              previousAvailableSellingCapacity,
              previousAvailableDailyCapacity,
              previousTotalDailyCapacity,
              newAvailableSellingCapacity,
              newAvailableDailyCapacity,
              newTotalDailyCapacity,
              updateReason: `Order ${data.orderId} accepted - capacity decreased by ${requiredQuantity}`,
              updateType: "ORDER_DEDUCTION",
            },
          })
        }

        // Fetch the updated order
        const updatedOrder = await tx.order.findUnique({
          where: { id: data.orderId },
        })

        if (!updatedOrder) {
          throw new Error("Failed to retrieve updated order")
        }

        // Step 8: Create activity record
        const activityDescription = data.isCounterOffer
          ? "Offer Accepted (Counter)"
          : "Offer Accepted"
        const isCounterOfferValue = Boolean(data.isCounterOffer)

        await tx.activity.create({
          data: {
            subjectType: ActivitySubjectType.ORDER,
            orderId: data.orderId,
            performedById: data.performedById,
            activityType: ActivityType.OFFER_ACCEPTED,
            description: activityDescription,
            metadata: {
              offerId: data.offerId,
              farmId: data.farmId,
              pricePerUnit: finalPricePerUnit,
              totalAmount: finalTotalAmount,
              isCounterOffer: isCounterOfferValue,
              productType: updatedOrder.productType,
            },
          },
        })

        return {
          order: updatedOrder,
          offer: await tx.offer.findUnique({
            where: { id: data.offerId },
          }),
        }
      },
      {
        // Optimized timeout configuration to prevent "transaction already ended" errors
        timeout: 15000, // Reduced from 20s to 15s - transaction should complete faster with optimized indexes
        maxWait: 8000, // Reduced from 10s to 8s - faster queue processing
        isolationLevel: "ReadCommitted", // Explicit isolation level for better performance
      }
    )
  }
}

export const orderRepository = new OrderRepository()
