/* eslint-disable max-lines, sort-imports, import/order, no-nested-ternary, @typescript-eslint/no-unnecessary-condition  */
/* eslint-disable max-params */
import {
  ActivitySubjectType,
  ActivityType,
  db,
  OfferStatus,
  OrderStatus,
  type Prisma,
  ReferralEarningStatus,
  ReferralType,
  ReportStatus,
} from "@package/db"
import {
  BUYER_REFERRAL_EARNING,
  BUYER_SERVICE_FEE,
  SELLER_REFERRAL_EARNING,
} from "@package/utils"
import { setVapidDetails, sendNotification } from "web-push"

import {
  getPreferredLocales,
  getPushMessage,
  getPushViewDetailLabel,
} from "../../../locales/push"
import type { PushLocale } from "../../../locales/push"

import { sellerRepository } from "../../seller/repository/seller.repository"

class TransportRepository {
  /**
   * Helper function to send push notification to a user
   * Fails silently to not interrupt the main flow
   */
  private async sendPushNotificationToUser(
    userId: string,
    payload: {
      title: string
      body: string
      url?: string
      icon?: string
      tag?: string // Unique tag to prevent replacing notifications
      priority?: "high" | "normal" | "low" // Notification priority
      locale?: PushLocale // For translating action button
    }
  ): Promise<void> {
    try {
      // Check if VAPID keys are configured
      const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
      const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY
      const vapidSubject =
        process.env.VAPID_SUBJECT || "mailto:admin@example.com"

      if (!vapidPublicKey || !vapidPrivateKey) {
        // VAPID keys not configured, skip push notification
        // Push notifications not configured - skipping
        return
      }

      // Initialize web-push
      setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey)

      // Get user's subscriptions
      const subscriptions = await db.pushSubscription.findMany({
        where: { userId },
      })

      if (subscriptions.length === 0) {
        // User has no subscriptions, nothing to send
        return
      }

      // Prepare notification payload with action button
      const notificationPayload = JSON.stringify({
        ...payload,
        timestamp: Date.now(),
        tag: payload.tag || `notification-${Date.now()}`, // Unique tag per notification
        data: {
          url: payload.url || "/",
        },
        actions: payload.url
          ? [
              {
                action: "view-detail",
                title: getPushViewDetailLabel(payload.locale ?? "en"),
              },
            ]
          : [],
      })

      // Determine urgency based on priority (web-push supports: "very-low", "low", "normal", "high")
      const urgency =
        payload.priority === "high"
          ? "high"
          : payload.priority === "low"
            ? "low"
            : "normal"

      // Send notifications to all user's devices
      await Promise.allSettled(
        subscriptions.map(async (subscription) => {
          try {
            await sendNotification(
              {
                endpoint: subscription.endpoint,
                keys: {
                  p256dh: subscription.p256dh,
                  auth: subscription.auth,
                },
              },
              notificationPayload,
              {
                urgency, // Set priority: "very-low", "low", "normal", "high"
                TTL: 86400, // Time to live: 24 hours (notifications stored if device offline)
              }
            )
          } catch (error) {
            // If subscription is invalid, remove it
            if (
              error instanceof Error &&
              (error.message.includes("410") ||
                error.message.includes("expired") ||
                error.message.includes("invalid"))
            ) {
              await db.pushSubscription.delete({
                where: { id: subscription.id },
              })
            }
            // Don't throw - we want to continue with other subscriptions
          }
        })
      )
    } catch (error) {
      // Log error but don't throw to avoid interrupting the main flow
      // Silently fail - push notification failure shouldn't break the main flow
    }
  }
  /**
   * CRITICAL FINANCIAL FUNCTION: Create ReferralEarning records for a delivered order
   *
   * Security measures:
   * 1. Uses unique constraint (orderId + referrerId + referralType) to prevent duplicates
   * 2. Only creates earnings if referral exists
   * 3. Uses transaction client to ensure atomicity
   * 4. Handles errors gracefully (doesn't fail order delivery if referral creation fails)
   *
   * Commission amounts:
   * - Seller referral: SELLER_REFERRAL_EARNING per delivered order
   * - Buyer referral: BUYER_REFERRAL_EARNING per delivered order
   * - If same user referred both: earns both (COMBINED_REFERRAL_EARNING)
   */
  private async createReferralEarningsForDeliveredOrder(
    tx: Prisma.TransactionClient,
    orderId: string,
    buyerId: string,
    sellerId: string
  ): Promise<void> {
    try {
      // Check if this is a free order (noBuyerFee = true)
      // For free orders: buyer referrers don't get earnings (no buyer fee collected)
      // But seller referrers still get earnings (seller fee is still collected)
      const order = await tx.order.findUnique({
        where: { id: orderId },
        select: { noBuyerFee: true },
      })

      const isFreeOrder = order?.noBuyerFee ?? false

      // Find referrals for buyer and seller
      const [buyerReferral, sellerReferral] = await Promise.all([
        // Find referral where buyer was referred (refereeId = buyerId)
        tx.referral.findUnique({
          where: { refereeId: buyerId },
          select: {
            id: true,
            referrerId: true,
            referralType: true,
          },
        }),
        // Find referral where seller was referred (refereeId = sellerId)
        tx.referral.findUnique({
          where: { refereeId: sellerId },
          select: {
            id: true,
            referrerId: true,
            referralType: true,
          },
        }),
      ])

      // Create earnings array to process
      // IMPORTANT: This array can contain 0, 1, or 2 records:
      // - 0 records: Neither buyer nor seller was referred
      // - 1 record: Either buyer OR seller was referred
      // - 2 records: Both buyer AND seller were referred (even if by the same user - separate records for clarity)
      const earningsToCreate: Array<{
        referrerId: string
        referralId: string
        referralType: ReferralType
        amount: number
      }> = []

      // Always create separate records for seller and buyer referrals
      // This keeps things simple and easy to understand, even if the same user referred both

      // Add seller referral earning - only if seller was referred
      // Seller referral is ALWAYS included (even for free orders) because seller fee is collected
      if (
        sellerReferral &&
        sellerReferral.referralType === ReferralType.SELLER
      ) {
        earningsToCreate.push({
          referrerId: sellerReferral.referrerId,
          referralId: sellerReferral.id,
          referralType: ReferralType.SELLER,
          amount: SELLER_REFERRAL_EARNING,
        })
      }

      // Add buyer referral earning - only if buyer was referred
      // Buyer referral is EXCLUDED for free orders (no buyer fee collected)
      if (
        !isFreeOrder &&
        buyerReferral &&
        buyerReferral.referralType === ReferralType.BUYER
      ) {
        earningsToCreate.push({
          referrerId: buyerReferral.referrerId,
          referralId: buyerReferral.id,
          referralType: ReferralType.BUYER,
          amount: BUYER_REFERRAL_EARNING,
        })
      }

      // Create earnings with duplicate prevention using unique constraint
      // The unique constraint on (orderId, referrerId, referralType) prevents duplicates
      // We use createMany with skipDuplicates to handle race conditions gracefully
      if (earningsToCreate.length > 0) {
        await tx.referralEarning.createMany({
          data: earningsToCreate.map((earning) => ({
            referrerId: earning.referrerId,
            referralId: earning.referralId,
            orderId,
            referralType: earning.referralType,
            amount: earning.amount,
            status: ReferralEarningStatus.EARNED,
          })),
          skipDuplicates: true, // CRITICAL: Prevents duplicate creation if already exists
        })
      }
    } catch (error) {
      // Log error but don't fail order delivery
      // Referral earnings are important but shouldn't block order completion
      // console.error(
      //   `[ReferralEarning] Failed to create referral earnings for order ${orderId}:`,
      //   error instanceof Error ? error.message : String(error)
      // )
      // Don't throw - allow order delivery to complete even if referral creation fails
    }
  }
  public async verifyTransportCode(
    code: string,
    deviceFingerprint: string
  ): Promise<
    | {
        orderId: string
        status: string
        hasOwnVehicle: boolean
        farmInfo: {
          name: string
          location: string
          province: string
          district: string
          tehsil: string
          ownerName: string
          ownerPhone: string
          ownerCountryCode: string
        } | null
        buyerPhone: string
        buyerCountryCode: string
        productType: string
        productSubType: string | null
        weightRangeInKgPerUnit: string | null
        quantity: string
        deliveryLocation: string | null
        deliveryProvince: string
        deliveryDistrict: string
        deliveryTehsil: string
        totalAmount: string | null
        pricePerUnit: number | null
        deliveryDate: string
        deliveryTimeSlotStart: string
        deliveryTimeSlotEnd: string
      }
    | {
        status: "ORDER_DELIVERED"
        hasOwnVehicle: boolean
      }
  > {
    if (!deviceFingerprint) {
      throw new Error("Device fingerprint is required")
    }

    const transportAssignment = await db.transportAssignment.findUnique({
      where: { driverCode: code },
      include: {
        order: {
          include: {
            farm: {
              include: {
                owner: {
                  select: {
                    id: true,
                    name: true,
                    phone: true,
                    countryCode: true,
                  },
                },
              },
            },
            buyer: {
              select: {
                phone: true,
                countryCode: true,
              },
            },
          },
        },
      },
    })

    if (!transportAssignment) {
      throw new Error("Invalid code")
    }

    const order = transportAssignment.order

    if (order.status === OrderStatus.ORDER_DELIVERED) {
      return {
        status: "ORDER_DELIVERED",
        hasOwnVehicle: order.hasOwnVehicle,
      }
    }

    if (transportAssignment.isCodeVerified) {
      if (transportAssignment.deviceFingerprint !== deviceFingerprint) {
        throw new Error(
          "Code has already been verified on a different device. Please use the same device where the code was originally verified."
        )
      }
    } else {
      if (
        transportAssignment.codeExpiresAt &&
        transportAssignment.codeExpiresAt < new Date()
      ) {
        throw new Error("Code has expired")
      }

      await db.$transaction(
        async (tx) => {
          await tx.transportAssignment.update({
            where: { id: transportAssignment.id },
            data: {
              isCodeVerified: true,
              codeVerifiedAt: new Date(),
              deviceFingerprint,
            },
          })

          if (order.status === OrderStatus.ORDER_CONFIRMED) {
            if (order.hasOwnVehicle) {
              const existingActivity = await tx.activity.findFirst({
                where: {
                  orderId: order.id,
                  activityType: ActivityType.BUYER_ON_WAY,
                },
              })

              if (!existingActivity) {
                await tx.order.update({
                  where: { id: order.id },
                  data: { status: OrderStatus.BUYER_ON_WAY },
                })

                await tx.activity.create({
                  data: {
                    orderId: order.id,
                    activityType: ActivityType.BUYER_ON_WAY,
                    subjectType: ActivitySubjectType.ORDER,
                    description: "Buyer is on the way to pick up the order",
                    performedById: order.buyerId,
                  },
                })
              }
            } else {
              const existingActivity = await tx.activity.findFirst({
                where: {
                  orderId: order.id,
                  activityType: ActivityType.ORDER_DISPATCHED,
                },
              })

              if (!existingActivity) {
                const sellerId = order.farm?.ownerId
                if (!sellerId) {
                  throw new Error("Farm owner not found")
                }

                await tx.order.update({
                  where: { id: order.id },
                  data: { status: OrderStatus.ORDER_DISPATCHED },
                })

                const driverName = transportAssignment.driverName
                const activityDescription = driverName
                  ? `Driver (${driverName}) has started dispatch`
                  : "Driver has started dispatch"

                await tx.activity.create({
                  data: {
                    orderId: order.id,
                    activityType: ActivityType.ORDER_DISPATCHED,
                    subjectType: ActivitySubjectType.ORDER,
                    description: activityDescription,
                    performedById: sellerId,
                  },
                })
              }
            }
          }
        },
        {
          maxWait: 10000,
          timeout: 30000,
        }
      )

      const updatedOrder = await db.order.findUnique({
        where: { id: order.id },
        select: { status: true },
      })
      if (updatedOrder) {
        order.status = updatedOrder.status
      }
    }

    return {
      orderId: order.id,
      status: order.status as string,
      hasOwnVehicle: order.hasOwnVehicle,
      // Use farm relation if available, otherwise use denormalized fields and fallback to offers
      farmInfo: (() => {
        // If farm relation exists, use it
        if (order.farm) {
          return {
            name: order.farm.name,
            location: order.farm.location || "",
            province: order.farm.province,
            district: order.farm.district,
            tehsil: order.farm.tehsil,
            ownerName: order.farm.owner.name || "",
            ownerPhone: order.farm.owner.phone || "",
            ownerCountryCode: order.farm.owner.countryCode || "+92",
          }
        }
        // Farm deleted - use denormalized fields from order
        if (order.sellerProvince || order.sellerLocation) {
          return {
            name: order.farmName || "Unknown Farm", // Use denormalized farm name
            location: order.sellerLocation || "",
            province: order.sellerProvince || "",
            district: order.sellerDistrict || "",
            tehsil: order.sellerTehsil || "",
            ownerName: order.sellerName || "Unknown Seller", // Use denormalized seller name
            ownerPhone: order.sellerPhone || "",
            ownerCountryCode: "+92", // Default country code
          }
        }
        return null
      })(),
      buyerPhone: order.buyer.phone || "",
      buyerCountryCode: order.buyer.countryCode || "+92",
      productType: order.productType,
      productSubType: order.productSubType,
      weightRangeInKgPerUnit: order.weightRangeInKgPerUnit,
      quantity: order.quantity,
      deliveryLocation: order.deliveryLocation,
      deliveryProvince: order.deliveryProvince,
      deliveryDistrict: order.deliveryDistrict,
      deliveryTehsil: order.deliveryTehsil,
      totalAmount: order.totalAmount?.toString() || null,
      pricePerUnit: order.pricePerUnit ? Number(order.pricePerUnit) : null,
      deliveryDate: order.deliveryDate.toISOString().split("T")[0],
      deliveryTimeSlotStart: order.deliveryTimeSlotStart,
      deliveryTimeSlotEnd: order.deliveryTimeSlotEnd,
    }
  }

  public async markBuyerDriverArrivedAtFarm(
    code: string,
    deviceFingerprint: string
  ): Promise<{ success: true; orderId: string }> {
    if (!deviceFingerprint) {
      throw new Error("Device fingerprint is required")
    }

    const transportAssignment = await db.transportAssignment.findUnique({
      where: { driverCode: code },
      include: {
        order: {
          include: {
            farm: {
              include: {
                owner: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
    })

    if (!transportAssignment) {
      throw new Error("Invalid code")
    }

    if (!transportAssignment.isCodeVerified) {
      throw new Error("Code has not been verified yet")
    }

    if (transportAssignment.deviceFingerprint !== deviceFingerprint) {
      throw new Error(
        "Code was verified on a different device. Please use the same device where the code was originally verified."
      )
    }

    const order = transportAssignment.order

    if (!order.hasOwnVehicle) {
      throw new Error(
        "Cannot mark as arrived. This feature is only available for orders where buyer provides their own vehicle."
      )
    }

    if (order.status !== OrderStatus.BUYER_ON_WAY) {
      throw new Error(
        "Cannot mark as arrived. Order status must be BUYER_ON_WAY. The code must be verified first."
      )
    }

    const transactionResult = await db.$transaction(
      async (tx) => {
        const existingActivity = await tx.activity.findFirst({
          where: {
            orderId: order.id,
            activityType: ActivityType.BUYER_ARRIVED,
          },
        })

        if (existingActivity) {
          return { success: true, orderId: order.id }
        }

        await tx.order.update({
          where: { id: order.id },
          data: { status: OrderStatus.BUYER_ARRIVED },
        })

        const driverName = transportAssignment.driverName
        const activityDescription = driverName
          ? `Driver (${driverName}) has arrived at the farm`
          : "Driver has arrived at the farm"

        await tx.activity.create({
          data: {
            orderId: order.id,
            activityType: ActivityType.BUYER_ARRIVED,
            subjectType: ActivitySubjectType.ORDER,
            description: activityDescription,
            performedById: order.buyerId,
          },
        })

        return { success: true, orderId: order.id }
      },
      {
        maxWait: 10000,
        timeout: 30000,
      }
    )

    // Send push notifications to both buyer and seller (non-blocking)
    // Get sellerId from denormalized field, farm relation, or accepted offer
    let sellerId: string | null = order.sellerId || null
    if (!sellerId) {
      if (order.farm?.ownerId) {
        sellerId = order.farm.ownerId
      } else if (order.farmId) {
        // Farm deleted, get sellerId from accepted offer
        const acceptedOffer = await db.offer.findFirst({
          where: {
            orderId: order.id,
            farmId: order.farmId,
            status: OfferStatus.OFFER_ACCEPTED,
          },
          select: {
            farm: {
              select: {
                ownerId: true,
              },
            },
          },
        })
        sellerId = acceptedOffer?.farm?.ownerId || null
      }
    }

    if (sellerId && transportAssignment) {
      const buyerName = order.buyerId
        ? await db.user
            .findUnique({
              where: { id: order.buyerId },
              select: { name: true },
            })
            .then((user) => user?.name || "The buyer")
        : "The buyer"

      const sellerName =
        order.sellerName || order.farm?.owner?.name || "The seller"
      // const driverName = assignment.driverName || "Driver"

      // Get unit label for the product type
      const { getUnitFor } = await import("@package/utils")
      const unit = getUnitFor(order.productType)

      // Format prices for notification
      // Use non-null assertion since we've already checked the values exist in the ternary condition
      const formattedPricePerUnit = order.pricePerUnit
        ? new Intl.NumberFormat("en-PK", {
            style: "currency",
            currency: "PKR",
            minimumFractionDigits: 0,
          }).format(Number(order.pricePerUnit!.toString()))
        : "N/A"
      const formattedTotalAmount = order.totalAmount
        ? new Intl.NumberFormat("en-PK", {
            style: "currency",
            currency: "PKR",
            minimumFractionDigits: 0,
          }).format(Number(order.totalAmount!.toString()))
        : "N/A"

      // Notify buyer and seller (batch locale lookup)
      const recipientIds = [order.buyerId, sellerId].filter(
        (id): id is string => !!id
      )
      const locales = await getPreferredLocales(recipientIds)
      const buyerLocale = order.buyerId
        ? (locales.get(order.buyerId) ?? "en")
        : null
      const sellerLocale = locales.get(sellerId) ?? "en"

      if (order.buyerId && buyerLocale) {
        const buyerMsg = getPushMessage(
          buyerLocale,
          "driverArrivedAtFarmToBuyer",
          {
            sellerName,
            formattedPricePerUnit,
            unit,
            formattedTotalAmount,
            orderId: order.id,
          }
        )
        this.sendPushNotificationToUser(order.buyerId, {
          ...buyerMsg,
          locale: buyerLocale,
          url: `/client/orders/${order.id}`,
          tag: `buyer-arrived-${order.id}`, // Unique tag
          priority: "normal", // Normal priority for status update
        }).catch(() => {
          // Already handled in the function, but catch here to be safe
        })
      }

      const sellerMsg = getPushMessage(
        sellerLocale,
        "driverArrivedAtFarmToSeller",
        {
          buyerName,
          formattedPricePerUnit,
          unit,
          formattedTotalAmount,
          orderId: order.id,
        }
      )
      this.sendPushNotificationToUser(sellerId, {
        ...sellerMsg,
        locale: sellerLocale,
        url: `/seller/orders/${order.id}`,
        tag: `buyer-arrived-${order.id}`, // Unique tag
        priority: "normal", // Normal priority for status update
      }).catch(() => {
        // Already handled in the function, but catch here to be safe
      })
    }

    return { success: true as const, orderId: transactionResult.orderId }
  }

  public async markSellerDriverArrivedAtBuyer(
    code: string,
    deviceFingerprint: string
  ): Promise<{ success: true; orderId: string }> {
    if (!deviceFingerprint) {
      throw new Error("Device fingerprint is required")
    }

    const transportAssignment = await db.transportAssignment.findUnique({
      where: { driverCode: code },
      include: {
        order: {
          include: {
            farm: {
              include: {
                owner: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
    })

    if (!transportAssignment) {
      throw new Error("Invalid code")
    }

    if (!transportAssignment.isCodeVerified) {
      throw new Error("Code has not been verified yet")
    }

    if (transportAssignment.deviceFingerprint !== deviceFingerprint) {
      throw new Error(
        "Code was verified on a different device. Please use the same device where the code was originally verified."
      )
    }

    const order = transportAssignment.order

    if (order.hasOwnVehicle) {
      throw new Error(
        "Cannot mark as arrived. This feature is only available for orders where seller provides transport."
      )
    }

    if (order.status !== OrderStatus.ORDER_DISPATCHED) {
      throw new Error(
        "Cannot mark as arrived. Order status must be ORDER_DISPATCHED."
      )
    }

    // Get sellerId from denormalized field, farm relation, or accepted offer
    let sellerId: string | null = order.sellerId || null
    if (!sellerId) {
      if (order.farm?.ownerId) {
        sellerId = order.farm.ownerId
      } else if (order.farmId) {
        // Farm deleted, get sellerId from accepted offer
        const acceptedOffer = await db.offer.findFirst({
          where: {
            orderId: order.id,
            farmId: order.farmId,
            status: OfferStatus.OFFER_ACCEPTED,
          },
          select: {
            farm: {
              select: {
                ownerId: true,
              },
            },
          },
        })
        sellerId = acceptedOffer?.farm?.ownerId || null
      }
    }

    if (!sellerId) {
      throw new Error("Seller not found for this order")
    }

    const transactionResult = await db.$transaction(
      async (tx) => {
        const existingActivity = await tx.activity.findFirst({
          where: {
            orderId: order.id,
            activityType: ActivityType.ORDER_ARRIVED,
          },
        })

        if (existingActivity) {
          return { success: true, orderId: order.id }
        }

        await tx.order.update({
          where: { id: order.id },
          data: { status: OrderStatus.ORDER_ARRIVED },
        })

        const driverName = transportAssignment.driverName
        const activityDescription = driverName
          ? `Driver (${driverName}) has arrived at buyer location`
          : "Driver has arrived at buyer location"

        await tx.activity.create({
          data: {
            orderId: order.id,
            activityType: ActivityType.ORDER_ARRIVED,
            subjectType: ActivitySubjectType.ORDER,
            description: activityDescription,
            performedById: sellerId!, // sellerId is guaranteed to be non-null here (checked above)
          },
        })

        return { success: true, orderId: order.id }
      },
      {
        maxWait: 10000,
        timeout: 30000,
      }
    )

    // Send push notifications to both buyer and seller (non-blocking)
    // sellerId is already defined above, reuse it
    if (sellerId && transportAssignment) {
      const sellerName =
        order.sellerName || order.farm?.owner?.name || "The seller"
      const driverName = transportAssignment.driverName || "Driver"

      // Get unit label for the product type
      const { getUnitFor } = await import("@package/utils")
      const unit = getUnitFor(order.productType)

      // Format prices for notification
      const formattedPricePerUnit = order.pricePerUnit
        ? new Intl.NumberFormat("en-PK", {
            style: "currency",
            currency: "PKR",
            minimumFractionDigits: 0,
          }).format(Number(order.pricePerUnit.toString()))
        : "N/A"

      // Get buyer service fee from order or use constant as fallback
      // For free orders (noBuyerFee = true), buyerServiceFee should be 0
      const buyerServiceFee = order.noBuyerFee
        ? 0
        : order.buyerServiceFee
          ? Number(order.buyerServiceFee)
          : BUYER_SERVICE_FEE

      // Calculate total amount including buyer service fee (only if not a free order)
      const totalAmountWithFee = order.totalAmount
        ? Number(order.totalAmount) + buyerServiceFee
        : null

      const formattedTotalAmount = totalAmountWithFee
        ? new Intl.NumberFormat("en-PK", {
            style: "currency",
            currency: "PKR",
            minimumFractionDigits: 0,
          }).format(totalAmountWithFee)
        : "N/A"

      // Notify buyer and seller (batch locale lookup)
      const recipientIds = [order.buyerId, sellerId].filter(
        (id): id is string => !!id
      )
      const locales = await getPreferredLocales(recipientIds)
      const buyerLocale = order.buyerId
        ? (locales.get(order.buyerId) ?? "en")
        : null
      const sellerLocale = locales.get(sellerId) ?? "en"

      if (order.buyerId && buyerLocale) {
        const buyerMsg = getPushMessage(buyerLocale, "orderArrivedToBuyer", {
          sellerName,
          formattedPricePerUnit,
          unit,
          formattedTotalAmount,
          orderId: order.id,
        })
        this.sendPushNotificationToUser(order.buyerId, {
          ...buyerMsg,
          locale: buyerLocale,
          url: `/client/orders/${order.id}`,
          tag: `order-arrived-${order.id}`, // Unique tag
          priority: "normal", // Normal priority for status update
        }).catch(() => {
          // Already handled in the function, but catch here to be safe
        })
      }

      const sellerMsg = getPushMessage(sellerLocale, "orderArrivedToSeller", {
        driverName,
        formattedPricePerUnit,
        unit,
        formattedTotalAmount,
        orderId: order.id,
      })
      this.sendPushNotificationToUser(sellerId, {
        ...sellerMsg,
        locale: sellerLocale,
        url: `/seller/orders/${order.id}`,
        tag: `order-arrived-${order.id}`, // Unique tag
        priority: "normal", // Normal priority for status update
      }).catch(() => {
        // Already handled in the function, but catch here to be safe
      })
    }

    return { success: true as const, orderId: transactionResult.orderId }
  }

  public async markOrderDeliveredBySellerDriver(
    code: string,
    deviceFingerprint: string
  ): Promise<{ success: true; orderId: string }> {
    if (!deviceFingerprint) {
      throw new Error("Device fingerprint is required")
    }

    const transportAssignment = await db.transportAssignment.findUnique({
      where: { driverCode: code },
      include: {
        order: {
          include: {
            farm: {
              include: {
                owner: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
    })

    if (!transportAssignment) {
      throw new Error("Invalid code")
    }

    if (!transportAssignment.isCodeVerified) {
      throw new Error("Code has not been verified yet")
    }

    if (transportAssignment.deviceFingerprint !== deviceFingerprint) {
      throw new Error(
        "Code was verified on a different device. Please use the same device where the code was originally verified."
      )
    }

    const order = transportAssignment.order

    if (order.hasOwnVehicle) {
      throw new Error(
        "Cannot mark as delivered. This feature is only available for orders where seller provides transport."
      )
    }

    if (order.status !== OrderStatus.ORDER_ARRIVED) {
      throw new Error(
        `Cannot mark as delivered. Order status must be ORDER_ARRIVED. Current status: ${order.status}`
      )
    }

    // If order has an unresolved report (any status other than RESOLVED), do not allow marking as delivered
    const hasUnresolvedReport = await db.orderReport.findFirst({
      where: {
        orderId: order.id,
        status: { not: ReportStatus.RESOLVED },
      },
      select: { id: true },
    })
    if (hasUnresolvedReport) {
      throw new Error(
        "Cannot mark as delivered. This order has an unresolved report. Please contact support."
      )
    }

    // Get sellerId from farm relation if available, otherwise from accepted offer
    let sellerId: string = ""
    if (order.farm?.ownerId) {
      sellerId = order.farm.ownerId
    } else if (order.farmId) {
      // Farm deleted, get sellerId from accepted offer
      const acceptedOffer = await db.offer.findFirst({
        where: {
          orderId: order.id,
          farmId: order.farmId,
          status: OfferStatus.OFFER_ACCEPTED,
        },
        select: {
          farm: {
            select: {
              ownerId: true,
            },
          },
        },
      })
      sellerId = acceptedOffer?.farm?.ownerId ?? ""
    }

    if (!sellerId) {
      throw new Error("Seller not found for this order")
    }

    const result = await db.$transaction(
      async (tx) => {
        const existingActivity = await tx.activity.findFirst({
          where: {
            orderId: order.id,
            activityType: ActivityType.ORDER_DELIVERED,
          },
        })

        if (existingActivity) {
          // Order is already delivered - referral earnings should already exist
          // But ensure they exist (idempotent check) in case they were missed
          await this.createReferralEarningsForDeliveredOrder(
            tx,
            order.id,
            order.buyerId,
            sellerId
          )
          // Order is already delivered - payment should already exist
          // But ensure it exists (idempotent check) in case it was missed
          await sellerRepository.createPaymentAndManageCycle(
            tx,
            order.id,
            sellerId
          )
          return { success: true, orderId: order.id }
        }

        await tx.order.update({
          where: { id: order.id },
          data: { status: OrderStatus.ORDER_DELIVERED },
        })

        const driverName = transportAssignment.driverName
        const activityDescription = driverName
          ? `Driver (${driverName}) has delivered the order to buyer`
          : "Driver has delivered the order to buyer"

        await tx.activity.create({
          data: {
            orderId: order.id,
            activityType: ActivityType.ORDER_DELIVERED,
            subjectType: ActivitySubjectType.ORDER,
            description: activityDescription,
            performedById: sellerId!, // sellerId is guaranteed to be non-null here (checked above)
            metadata: {
              hasOwnVehicle: order.hasOwnVehicle,
            },
          },
        })

        // CRITICAL: Create ReferralEarning records for buyer and seller referrals
        // This must be done atomically within the same transaction
        await this.createReferralEarningsForDeliveredOrder(
          tx,
          order.id,
          order.buyerId,
          sellerId
        )

        // CRITICAL: Create Payment record and manage CommissionPaymentCycle
        // This must be done atomically within the same transaction
        await sellerRepository.createPaymentAndManageCycle(
          tx,
          order.id,
          sellerId
        )

        // Check and award free orders to buyer after every X completed orders
        // This is a bonus feature and won't block order delivery if it fails
        await sellerRepository.checkAndAwardFreeOrdersAfterCompletedOrders(
          tx,
          order.buyerId
        )

        return { success: true, orderId: order.id }
      },
      {
        maxWait: 10000,
        timeout: 30000,
      }
    )

    // Send push notifications to both buyer and seller (non-blocking)
    // This is for third-party driver delivery case
    const driverName = transportAssignment.driverName || "Driver"
    const sellerName = order.farm?.owner?.name || "The seller"

    // Get unit label for the product type
    const { getUnitFor } = await import("@package/utils")
    const unit = getUnitFor(order.productType)

    // Format prices for notification
    const formattedPricePerUnit = order.pricePerUnit
      ? new Intl.NumberFormat("en-PK", {
          style: "currency",
          currency: "PKR",
          minimumFractionDigits: 0,
        }).format(Number(order.pricePerUnit.toString()))
      : "N/A"

    // Get buyer service fee from order or use constant as fallback
    const buyerServiceFee = order.buyerServiceFee
      ? Number(order.buyerServiceFee)
      : BUYER_SERVICE_FEE

    // Calculate total amount including buyer service fee
    const totalAmountWithFee = order.totalAmount
      ? Number(order.totalAmount) + buyerServiceFee
      : null

    const formattedTotalAmount = totalAmountWithFee
      ? new Intl.NumberFormat("en-PK", {
          style: "currency",
          currency: "PKR",
          minimumFractionDigits: 0,
        }).format(totalAmountWithFee)
      : "N/A"

    // Notify buyer
    // Notify buyer and seller (batch locale lookup)
    const locales = await getPreferredLocales([order.buyerId, sellerId])
    const buyerLocale = locales.get(order.buyerId) ?? "en"
    const sellerLocale = locales.get(sellerId) ?? "en"

    const buyerMsg = getPushMessage(buyerLocale, "orderDeliveredToBuyer", {
      sellerName,
      formattedPricePerUnit,
      unit,
      formattedTotalAmount,
      orderId: order.id,
    })
    this.sendPushNotificationToUser(order.buyerId, {
      ...buyerMsg,
      locale: buyerLocale,
      url: `/client/orders/${order.id}`,
      tag: `delivered-${order.id}`, // Unique tag
      priority: "normal", // Normal priority for delivery
    }).catch(() => {
      // Already handled in the function, but catch here to be safe
    })

    // Notify seller
    const sellerMsg = getPushMessage(sellerLocale, "orderDeliveredToSeller", {
      driverName,
      formattedPricePerUnit,
      unit,
      formattedTotalAmount,
      orderId: order.id,
    })
    this.sendPushNotificationToUser(sellerId, {
      ...sellerMsg,
      locale: sellerLocale,
      url: `/seller/orders/${order.id}`,
      tag: `delivered-${order.id}`, // Unique tag
      priority: "normal", // Normal priority for delivery
    }).catch(() => {
      // Already handled in the function, but catch here to be safe
    })

    return { success: true, orderId: result.orderId }
  }
}

export const transportRepository = new TransportRepository()
