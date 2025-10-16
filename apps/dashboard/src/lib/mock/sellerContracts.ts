import { addDays } from "date-fns"

// Seller-side mock contracts and activities, separate from buyer mocks

export type SellerContractActivity = {
  id: string
  contractId: string
  performedById: string
  activityType:
    | "CONTRACT_CONFIRMED"
    | "CONTRACT_PAUSED"
    | "CONTRACT_CANCELLED"
    | "CONTRACT_TERMINATED"
    | "CONTRACT_EXTENSION_REQUESTED"
    | "CONTRACT_EXTENSION_ACCEPTED"
    | "CONTRACT_EXTENSION_REJECTED"
  description: string
  createdAt: string
}

export type SellerContract = {
  id: string
  productType: string
  subtype?: string
  quantity: string
  buyerLocation: string
  deliveryFrequency: string
  period: string
  pricePerUnit: string
  totalContractValue: string
  timeSlot?: { startTime: string; endTime: string }
  status:
    | "CONTRACT_PENDING"
    | "CONTRACT_CONFIRMED"
    | "CONTRACT_ACTIVE"
    | "CONTRACT_PAUSED"
    | "CONTRACT_EXPIRED"
    | "CONTRACT_CANCELLED"
    | "CONTRACT_TERMINATED"
    | "CONTRACT_ENDED"
  cancelledAtStage?:
    | "CONTRACT_PENDING"
    | "CONTRACT_CONFIRMED"
    | "CONTRACT_ACTIVE"
  createdAt: string
  // Weight range for chicken products (matches schema field)
  weightRangeInKgPerUnit?: string
}

const MOCK_ANCHOR_DATE = new Date("2024-01-20T12:00:00Z")

const SELLER_CONTRACTS: SellerContract[] = [
  {
    id: "SCNT-1001",
    productType: "CHICKEN",
    subtype: "BROILER",
    quantity: "2,000 kg",
    buyerLocation: "DHA Phase 5, Lahore",
    deliveryFrequency: "Weekly",
    period: "2024-01-01 → 2024-03-31",
    pricePerUnit: "PKR 540/kg",
    totalContractValue: "PKR 12,960,000",
    timeSlot: { startTime: "08:00", endTime: "10:00" },
    status: "CONTRACT_ACTIVE",
    weightRangeInKgPerUnit: "2-3",
    createdAt: new Date("2024-01-01T00:00:00Z").toISOString(),
  },
  {
    id: "SCNT-1002",
    productType: "CHICKEN",
    subtype: "DESI",
    quantity: "1,500 kg",
    buyerLocation: "Gulberg, Lahore",
    deliveryFrequency: "Weekly",
    period: "2024-01-10 → 2024-06-30",
    pricePerUnit: "PKR 720/kg",
    totalContractValue: "PKR 2,400,000",
    timeSlot: { startTime: "06:00", endTime: "08:00" },
    status: "CONTRACT_CONFIRMED",
    weightRangeInKgPerUnit: "1-2",
    createdAt: new Date("2024-01-10T00:00:00Z").toISOString(),
  },
]

export const SellerMockContracts = {
  getRecentContracts(): SellerContract[] {
    return SELLER_CONTRACTS.slice()
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 5)
  },

  getContractById(id: string): SellerContract | undefined {
    return SELLER_CONTRACTS.find((c) => c.id === id)
  },

  getActivitiesForContract(contractId: string): SellerContractActivity[] {
    const contract = this.getContractById(contractId)
    if (!contract) {
      return [
        {
          id: `SCACT-${contractId}-1`,
          contractId,
          performedById: `USER-750`,
          activityType: "CONTRACT_CONFIRMED",
          description: "CONTRACT CONFIRMED",
          createdAt: addDays(MOCK_ANCHOR_DATE, -3).toISOString(),
        },
      ]
    }

    // Allowed activity types per schema.prisma ActivityType
    const confirmed: SellerContractActivity["activityType"] =
      "CONTRACT_CONFIRMED"
    const paused: SellerContractActivity["activityType"] = "CONTRACT_PAUSED"
    const cancelled: SellerContractActivity["activityType"] =
      "CONTRACT_CANCELLED"
    const terminated: SellerContractActivity["activityType"] =
      "CONTRACT_TERMINATED"
    const extRequested: SellerContractActivity["activityType"] =
      "CONTRACT_EXTENSION_REQUESTED"
    const extAccepted: SellerContractActivity["activityType"] =
      "CONTRACT_EXTENSION_ACCEPTED"
    // const extRejected: SellerContractActivity["activityType"] = "CONTRACT_EXTENSION_REJECTED"

    let types: SellerContractActivity["activityType"][] = []

    switch (contract.status) {
      case "CONTRACT_PENDING":
        // No explicit pending activity in schema; show extension request as initial action
        types = [extRequested]
        break
      case "CONTRACT_CONFIRMED":
        types = [confirmed]
        break
      case "CONTRACT_ACTIVE":
        // ACTIVE is not an ActivityType; represent as confirmed and an extension accepted
        types = [confirmed, extAccepted]
        break
      case "CONTRACT_PAUSED":
        types = [confirmed, paused]
        break
      case "CONTRACT_EXPIRED":
        // EXPIRED not present; represent as terminated for audit
        types = [confirmed, terminated]
        break
      case "CONTRACT_CANCELLED":
        types = [cancelled]
        break
      case "CONTRACT_TERMINATED":
        types = [terminated]
        break
      case "CONTRACT_ENDED":
        // ENDED not present; represent as terminated
        types = [terminated]
        break
      default:
        types = [confirmed]
    }

    return types.map((t, i) => ({
      id: `SCACT-${contractId}-${i + 1}`,
      contractId,
      performedById: `USER-${850 + i}`,
      activityType: t,
      description: t.replace(/_/g, " "),
      createdAt: addDays(MOCK_ANCHOR_DATE, -3 + i).toISOString(),
    }))
  },
}
