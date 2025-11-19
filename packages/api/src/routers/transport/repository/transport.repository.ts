/* eslint-disable max-lines */
import { ActivitySubjectType, ActivityType, db, OrderStatus } from "@package/db"

class TransportRepository {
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
      farmInfo: order.farm
        ? {
            name: order.farm.name,
            location: order.farm.location || "",
            province: order.farm.province,
            district: order.farm.district,
            tehsil: order.farm.tehsil,
            ownerName: order.farm.owner.name || "",
            ownerPhone: order.farm.owner.phone || "",
            ownerCountryCode: order.farm.owner.countryCode || "+92",
          }
        : null,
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
        order: true,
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

    return await db.$transaction(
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
              select: {
                ownerId: true,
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

    if (!order.farm) {
      throw new Error("Farm not found for this order")
    }
    const sellerId = order.farm.ownerId

    return await db.$transaction(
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
            performedById: sellerId,
          },
        })

        return { success: true, orderId: order.id }
      },
      {
        maxWait: 10000,
        timeout: 30000,
      }
    )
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
              select: {
                ownerId: true,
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

    if (!order.farm) {
      throw new Error("Farm not found for this order")
    }
    const sellerId = order.farm.ownerId

    return await db.$transaction(
      async (tx) => {
        const existingActivity = await tx.activity.findFirst({
          where: {
            orderId: order.id,
            activityType: ActivityType.ORDER_DELIVERED,
          },
        })

        if (existingActivity) {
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
            performedById: sellerId,
            metadata: {
              hasOwnVehicle: order.hasOwnVehicle,
            },
          },
        })

        return { success: true, orderId: order.id }
      },
      {
        maxWait: 10000,
        timeout: 30000,
      }
    )
  }
}

export const transportRepository = new TransportRepository()
