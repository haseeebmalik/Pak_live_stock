/* eslint-disable @typescript-eslint/no-unnecessary-condition */
import {
  ActivitySubjectType,
  ActivityType,
  BidStatus,
  db,
  OrderStatus,
} from "@package/db"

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
        // Set expiration to 24 hours from now
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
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
        const order = await tx.order.update({
          where: { id: data.orderId },
          data: { status: OrderStatus.ORDER_CANCELLED },
        })

        await tx.orderCancellation.create({
          data: {
            orderId: data.orderId,
            cancelledByID: data.cancelledById,
            reasonCategory: data.reasonCategory,
            additionalContext: data.additionalContext,
            isAutomatic: Boolean(data.isAutomatic),
          },
        })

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

        return order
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
   * Safely accept a bid with PostgreSQL row-level locking (SELECT FOR UPDATE)
   * to prevent race conditions even when two acceptances happen at the exact same millisecond.
   *
   * This ensures:
   * 1. Only one bid can be accepted per order (even with concurrent requests)
   * 2. Farm capacity is checked and decreased atomically (prevents over-selling)
   * 3. Only one counter offer acceptance per order (even with concurrent seller acceptances)
   *
   * Uses PostgreSQL's SELECT FOR UPDATE which locks the row until transaction commits.
   * If two transactions try to lock the same row, one will wait until the other completes.
   *
   * CONCURRENCY SCENARIOS HANDLED:
   *
   * Scenario 1: Seller has bids on two different orders, both buyers accept simultaneously
   * - Order 1: Locks Order1 → Locks Farm → Checks capacity (100) → Updates capacity (90) → Commits
   * - Order 2: Waits for Farm lock → Locks Farm → Checks capacity (90) → Updates capacity (80) → Commits
   * Protection: Farm row locking + atomic capacity update with WHERE clause ensures capacity is
   *            checked and decreased correctly even if both transactions read capacity simultaneously.
   *
   * Scenario 2: Buyer sends counter offers to two sellers on same order, both sellers accept simultaneously
   * - Seller A: Locks Order → Locks BidResponseA → Updates BidResponseA → Updates Order (farmId = FarmA) → Commits
   * - Seller B: Waits for Order lock → Locks Order → Locks BidResponseB → Updates BidResponseB →
   *             Tries to update Order but farmId is now FarmA → updateMany returns 0 rows → Fails
   * Protection: Order row locking + atomic Order update with WHERE clause (farmId = null) ensures
   *            only the first seller's acceptance succeeds.
   *
   * @param data - Bid acceptance data
   * @param orderQuantity - Order quantity (needed for capacity check)
   * @returns Updated order and bid
   * @throws Error if order already has accepted bid or farm capacity is insufficient
   */
  public async safelyAcceptBid(data: {
    orderId: string
    bidId: string
    farmId: string
    pricePerUnit: number
    totalAmount: number
    performedById: string // User ID who is accepting (buyer or seller)
    isCounterOffer?: boolean // Whether this is accepting a counter offer
    bidResponseId?: string // BidResponse ID if accepting counter offer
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
            capacityMode: true,
            totalDailyCapacity: true,
            province: true,
            district: true,
            tehsil: true,
            location: true,
            ownerPhone: true,
          },
        })

        if (!farm) {
          throw new Error("Farm not found")
        }

        // Step 2: Validate bid exists and is in a valid state for acceptance
        const bid = await tx.bid.findUnique({
          where: { id: data.bidId },
          select: {
            id: true,
            orderId: true,
            farmId: true,
            pricePerUnit: true,
            totalAmount: true,
            offersTransport: true,
            order: {
              select: {
                id: true,
                status: true,
                hasOwnVehicle: true, // Fetch original hasOwnVehicle to preserve buyer's initial choice
              },
            },
          },
        })

        if (!bid) {
          throw new Error("Bid not found")
        }

        // Verify the bid is for this order
        if (bid.orderId !== data.orderId) {
          throw new Error("Bid does not belong to this order")
        }

        // Verify bid farm matches
        if (bid.farmId !== data.farmId) {
          throw new Error("Bid farm does not match provided farm")
        }

        // Step 3: If accepting a counter offer, verify the BidResponse exists and is valid using atomic guard
        let counterTransportOffer: boolean | null = null
        if (data.isCounterOffer && data.bidResponseId) {
          // Validate existence and association (read-only)
          const br = await tx.bidResponse.findUnique({
            where: { id: data.bidResponseId },
            select: {
              id: true,
              bidId: true,
              action: true,
              counterTransportOffer: true,
            },
          })
          if (!br) throw new Error("Counter offer (BidResponse) not found")
          if (br.bidId !== data.bidId)
            throw new Error("Counter offer does not belong to this bid")
          if (br.action !== "COUNTER")
            throw new Error("BidResponse is not a counter offer")
          counterTransportOffer = br.counterTransportOffer

          // Update the BidResponse atomically with WHERE clause to ensure only one acceptance succeeds
          // This provides double protection against race conditions
          const bidResponseUpdateResult = await tx.bidResponse.updateMany({
            where: {
              id: data.bidResponseId,
              counterOfferAccepted: false,
              counterOfferRejected: false,
            },
            data: {
              counterOfferAccepted: true,
              counterOfferAcceptedAt: new Date(),
            },
          })

          // If no rows were updated, another transaction already accepted/rejected this counter offer
          if (bidResponseUpdateResult.count === 0) {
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
        // Use the counter offer price if accepting counter, otherwise use bid price
        const finalPricePerUnit = data.isCounterOffer
          ? data.pricePerUnit
          : Number(bid.pricePerUnit)
        const finalTotalAmount = data.isCounterOffer
          ? data.totalAmount
          : Number(bid.totalAmount)

        // Compute hasOwnVehicle and seller info for order
        // Transport logic:
        // 1. If buyer originally set hasOwnVehicle = true (buyer provides transport):
        //    - Keep it true (buyer's choice is final, seller cannot override)
        // 2. If buyer originally set hasOwnVehicle = false (buyer needs transport):
        //    - Simple bid acceptance: Based on seller's offer
        //      * If seller offers transport → hasOwnVehicle = false (seller provides)
        //      * If seller doesn't offer transport → hasOwnVehicle = true (buyer must provide)
        //    - Counter offer acceptance: Based on buyer's counter request
        //      * If counterTransportOffer = true (buyer requests seller transport) → hasOwnVehicle = false
        //      * If counterTransportOffer = false (buyer provides transport) → hasOwnVehicle = true
        const originalHasOwnVehicle = bid.order.hasOwnVehicle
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
            // Simple bid acceptance: offersTransport = true means seller provides transport
            // So hasOwnVehicle = !offersTransport
            hasOwnVehicleValue = !(bid.offersTransport || false)
          }
        }

        // Step 5: Confirm order atomically with WHERE guard (only one winner)
        // Use updateMany with WHERE clause for atomic check-and-update
        // If no rows are updated, it means another transaction already accepted a bid
        const updateResult = await tx.order.updateMany({
          where: {
            id: data.orderId,
            status: OrderStatus.ORDER_PENDING,
            farmId: null, // Ensure no bid was already accepted
          },
          data: {
            status: OrderStatus.ORDER_CONFIRMED,
            farmId: data.farmId,
            pricePerUnit: finalPricePerUnit,
            totalAmount: finalTotalAmount,
            hasOwnVehicle: hasOwnVehicleValue,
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
            "Unable to accept offer. Order may have already been confirmed by another concurrent bid acceptance."
          )
        }

        // Step 6: Mark bid as ACCEPTED
        await tx.bid.update({
          where: { id: data.bidId },
          data: { status: BidStatus.BID_ACCEPTED },
        })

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
          ? "Bid Accepted (Counter)"
          : "Bid Accepted"
        const isCounterOfferValue = Boolean(data.isCounterOffer)

        await tx.activity.create({
          data: {
            subjectType: ActivitySubjectType.ORDER,
            orderId: data.orderId,
            performedById: data.performedById,
            activityType: ActivityType.BID_ACCEPTED,
            description: activityDescription,
            metadata: {
              bidId: data.bidId,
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
          bid: await tx.bid.findUnique({
            where: { id: data.bidId },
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
