import { db } from "@package/db"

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
}

export const contractRepository = new ContractRepository()
