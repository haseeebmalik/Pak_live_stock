import { TRPCError } from "@trpc/server"

import type { CreateContractArgs } from "./contract.service.types"

import { contractRepository } from "../repository/contract.repository"

class ContractService {
  public async createContract(args: CreateContractArgs) {
    if (!args.session) {
      throw new TRPCError({
        message: "You need to be logged in to create a contract.",
        code: "UNAUTHORIZED",
      })
    }

    // Convert hasOwnVehicle from "yes"/"no" to boolean
    const hasOwnVehicle = args.input.hasOwnVehicle === "yes"

    // Create the contract
    const contract = await contractRepository.createContract({
      buyerId: args.session.id,
      productType: args.input.productType,
      productSubType: args.input.productSubType,
      quantity: args.input.quantity,
      eggSize: args.input.eggSize,
      eggCategory: args.input.eggCategory,
      weightRangeInKgPerUnit: args.input.weightRangeInKgPerUnit,
      deliveryLocation: args.input.deliveryLocation,
      deliveryProvince: args.input.deliveryProvince,
      deliveryDistrict: args.input.deliveryDistrict,
      deliveryTehsil: args.input.deliveryTehsil,
      buyerPhone: args.input.buyerPhone,
      deliveryFrequency: args.input.deliveryFrequency,
      startDate: args.input.startDate,
      endDate: args.input.endDate,
      deliveryTimeSlotStart: args.input.deliveryTimeSlotStart,
      deliveryTimeSlotEnd: args.input.deliveryTimeSlotEnd,
      hasOwnVehicle,
    })

    return contract
  }
}

export const contractService = new ContractService()
