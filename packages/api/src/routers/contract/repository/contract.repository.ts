import { db } from "@package/db"
import { calculateExpirationDate } from "@package/utils"

import type { CreateContractData } from "./contract.repository.types"

class ContractRepository {
  public async createContract(data: CreateContractData) {
    return db.contract.create({
      data: {
        buyerId: data.buyerId,
        productType: data.productType,
        productSubType: data.productSubType,
        quantity: data.quantity,
        eggSize: data.eggSize,
        eggCategory: data.eggCategory,
        eggSubtype: data.eggSubtype,
        weightRangeInKgPerUnit: data.weightRangeInKgPerUnit,
        deliveryLocation: data.deliveryLocation,
        deliveryProvince: data.deliveryProvince,
        deliveryDistrict: data.deliveryDistrict,
        deliveryTehsil: data.deliveryTehsil,
        buyerPhone: data.buyerPhone,
        deliveryFrequency: data.deliveryFrequency,
        startDate: data.startDate,
        endDate: data.endDate,
        deliveryTimeSlotStart: data.deliveryTimeSlotStart,
        deliveryTimeSlotEnd: data.deliveryTimeSlotEnd,
        hasOwnVehicle: data.hasOwnVehicle,
        // Calculate expiration as next calendar day at midnight UTC
        // Globally scalable - works for any timezone without hardcoding
        expiresAt: calculateExpirationDate(data.startDate),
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
}

export const contractRepository = new ContractRepository()
