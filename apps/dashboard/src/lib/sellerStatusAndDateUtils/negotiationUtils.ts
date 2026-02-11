/**
 * Seller Negotiation Utilities
 * Comprehensive utilities for seller offer negotiation and counter-offer management
 */

import type { $Enums } from "@package/db"

// ============================================
// SELLER NEGOTIATION TYPES
// ============================================

export type SellerFarmInfo = {
  id: string
  name: string
  province: string
  district: string
  tehsil: string
  capacityMode: "ONE_TIME" | "PER_DAY"
  capacityUnit: "KG" | "DOZEN" | "LITER"
  availableSellingCapacity: number // For chicken farms (ONE_TIME mode)
  availableDailyCapacity: number // For milk/egg farms (PER_DAY mode)
  totalDailyCapacity: number | null // For milk/egg farms (PER_DAY mode)
  // Poultry farm management (only meaningful for CHICKEN farms)
  readyFlocks?: Array<{
    id: string
    name: string
    readyForSaleAt?: string | null
    latestAvgWeightKg?: number | null
    latestWeightMeasuredAt?: string | null
  }>
}

export type SellerNegotiationContext = {
  orderId: string
  productType: $Enums.FarmType
  subtype: string
  quantity: number
  unit: string
  buyerName: string
  deliveryDate: string
  deliveryTimeSlot?: {
    startTime: string
    endTime: string
    timezone: string
  }
  deliveryLocation: string
  deliveryProvince: string
  deliveryDistrict: string
  deliveryTehsil: string
  weightRangeInKgPerUnit?: string
  eggSize?: $Enums.EggSize
  eggCategory?: $Enums.EggCategory
  hasOwnVehicle: boolean
  orderStatus: $Enums.OrderStatus
  orderExpiresAt?: string
  sellerFarms: SellerFarmInfo[]
  orderFarmId?: string // The farmId of the accepted offer (if order is confirmed)
}

export type SellerOfferData = {
  id: string
  orderId: string
  farmId: string
  flockId?: string | null
  flockName?: string | null
  weightPerBirdKg?: number | null
  pricePerUnit: number
  totalAmount: number
  offersTransport: boolean
  status: $Enums.OfferStatus
  offerAttemptNumber: number
  createdAt: string
  expiresAt: string

  // Counter offer data from buyer
  hasCounterOffer: boolean
  counterPricePerUnit?: number
  counterTotalAmount?: number
  counterTransportOffer?: boolean
  counterOfferCreatedAt?: string
  counterOfferExpiresAt?: string // When the counter offer expires
  counterOfferAccepted?: boolean
  offerResponseId?: string // ID of the OfferResponse for accepting/rejecting counter offers
}

export type OfferActionType =
  | "ACCEPT_COUNTER"
  | "REJECT_COUNTER"
  | "COUNTER_BACK"
  | "WITHDRAW_OFFER"

// ============================================
// SELLER OFFER VALIDATION
// ============================================

export function validateSellerOfferPrice(
  pricePerUnit: number,
  orderContext: SellerNegotiationContext
): {
  isValid: boolean
  error?: string
  warnings: string[]
} {
  const warnings: string[] = []

  // Basic validation
  if (pricePerUnit <= 0) {
    return {
      isValid: false,
      error: "Price per unit must be greater than 0",
      warnings,
    }
  }

  // Market-based validation (simplified for demo)
  const marketRanges = {
    CHICKEN: { min: 300, max: 800, optimal: { min: 400, max: 600 } },
    EGG: { min: 15, max: 35, optimal: { min: 18, max: 28 } },
    MILK: { min: 80, max: 150, optimal: { min: 90, max: 120 } },
  }

  const range = marketRanges[orderContext.productType]

  if (pricePerUnit < range.min) {
    warnings.push(`Price is below market minimum (PKR ${range.min})`)
  }

  if (pricePerUnit > range.max) {
    warnings.push(`Price is above market maximum (PKR ${range.max})`)
  }

  if (pricePerUnit < range.optimal.min || pricePerUnit > range.optimal.max) {
    warnings.push(
      `Consider pricing between PKR ${range.optimal.min}-${range.optimal.max} for better acceptance`
    )
  }

  return {
    isValid: true,
    warnings,
  }
}

// ============================================
// COUNTER OFFER ANALYSIS
// ============================================

export function analyzeCounterOffer(originalOffer: SellerOfferData): {
  priceDifference: number
  pricePercentageChange: number
  totalAmountDifference: number
  transportChanged: boolean
  recommendation: "ACCEPT" | "COUNTER" | "REJECT"
  reasoning: string
  suggestedCounterPrice?: number
} {
  if (!originalOffer.hasCounterOffer || !originalOffer.counterPricePerUnit) {
    throw new Error("No counter offer to analyze")
  }

  const priceDifference =
    originalOffer.counterPricePerUnit - originalOffer.pricePerUnit
  const pricePercentageChange =
    (priceDifference / originalOffer.pricePerUnit) * 100
  const totalAmountDifference =
    (originalOffer.counterTotalAmount || 0) - originalOffer.totalAmount
  const transportChanged =
    originalOffer.counterTransportOffer !== originalOffer.offersTransport

  let recommendation: "ACCEPT" | "COUNTER" | "REJECT" = "COUNTER"
  let reasoning = ""
  let suggestedCounterPrice: number | undefined

  // Decision logic based on price change
  if (Math.abs(pricePercentageChange) <= 5) {
    recommendation = "ACCEPT"
    reasoning =
      "Price difference is minimal (≤5%). Good to accept and secure the order."
  } else if (pricePercentageChange > 5 && pricePercentageChange <= 15) {
    recommendation = "COUNTER"
    reasoning = "Price increase is reasonable but you can negotiate further."
    suggestedCounterPrice = Math.round(
      originalOffer.pricePerUnit + priceDifference * 0.7
    )
  } else if (pricePercentageChange < -5 && pricePercentageChange >= -15) {
    recommendation = "COUNTER"
    reasoning =
      "Price reduction request is manageable. Consider meeting halfway."
    suggestedCounterPrice = Math.round(
      originalOffer.pricePerUnit + priceDifference * 0.5
    )
  } else if (pricePercentageChange > 15) {
    recommendation = "REJECT"
    reasoning =
      "Price increase is too high (>15%). Consider rejecting or significant counter-offer."
  } else if (pricePercentageChange < -15) {
    recommendation = "REJECT"
    reasoning =
      "Price reduction request is too steep (<-15%). May not be profitable."
  }

  // Adjust recommendation based on transport changes
  if (
    transportChanged &&
    !originalOffer.offersTransport &&
    originalOffer.counterTransportOffer
  ) {
    reasoning +=
      " Note: Buyer is requesting transport service - factor in transport costs."
  }

  return {
    priceDifference,
    pricePercentageChange,
    totalAmountDifference,
    transportChanged,
    recommendation,
    reasoning,
    suggestedCounterPrice,
  }
}

// ============================================
// OFFER STRATEGY HELPERS
// ============================================

// Removed unused: calculateOptimalOfferPrice

// ============================================
// OFFER TIMING UTILITIES
// ============================================

// Removed unused: getOfferUrgencyLevel

// ============================================
// PROFIT CALCULATION
// ============================================

type CalculateOfferProfitabilityOptions = {
  pricePerUnit: number
  quantity: number
  productType: $Enums.FarmType
  offersTransport?: boolean
}

export function calculateOfferProfitability(
  options: CalculateOfferProfitabilityOptions
): {
  revenue: number
  estimatedCosts: number
  estimatedProfit: number
  profitMargin: number
  profitabilityRating: "POOR" | "FAIR" | "GOOD" | "EXCELLENT"
} {
  const {
    pricePerUnit,
    quantity,
    productType,
    offersTransport = false,
  } = options
  const revenue = pricePerUnit * quantity

  // Simplified cost calculation (in real app, this would be more sophisticated)
  const baseCosts = {
    CHICKEN: 300, // per kg
    EGG: 16, // per dozen
    MILK: 70, // per liter
  }

  let costPerUnit = baseCosts[productType]

  // Add transport costs if applicable
  if (offersTransport) {
    const transportCostPerUnit = {
      CHICKEN: 25,
      EGG: 2,
      MILK: 8,
    }
    costPerUnit += transportCostPerUnit[productType]
  }

  const estimatedCosts = costPerUnit * quantity
  const estimatedProfit = revenue - estimatedCosts
  const profitMargin = (estimatedProfit / revenue) * 100

  let profitabilityRating: "POOR" | "FAIR" | "GOOD" | "EXCELLENT" = "POOR"

  if (profitMargin >= 25) {
    profitabilityRating = "EXCELLENT"
  } else if (profitMargin >= 15) {
    profitabilityRating = "GOOD"
  } else if (profitMargin >= 8) {
    profitabilityRating = "FAIR"
  }

  return {
    revenue,
    estimatedCosts,
    estimatedProfit,
    profitMargin,
    profitabilityRating,
  }
}

// ============================================
// OFFER RESPONSE FORMATTING
// ============================================

type FormatOfferResponseOptions = {
  action: OfferActionType
  offerData: SellerOfferData
  newPrice?: number
  newTransportOffer?: boolean
}

export function formatOfferResponse(options: FormatOfferResponseOptions): {
  title: string
  message: string
  actionButtonText: string
  actionButtonClass: string
} {
  const { action, offerData, newPrice } = options
  switch (action) {
    case "ACCEPT_COUNTER":
      return {
        title: "Accept Counter Offer",
        message: `Accept buyer's counter offer of PKR ${offerData.counterPricePerUnit}/${getUnitFromProductType()} and proceed with the order.`,
        actionButtonText: "Accept Counter Offer",
        actionButtonClass: "bg-green-600 hover:bg-green-700",
      }

    case "REJECT_COUNTER":
      return {
        title: "Reject Counter Offer",
        message:
          "Decline the buyer's counter offer. This will end the negotiation for this offer.",
        actionButtonText: "Reject Counter Offer",
        actionButtonClass: "bg-red-600 hover:bg-red-700",
      }

    case "COUNTER_BACK":
      return {
        title: "Send Counter Offer",
        message: `Propose PKR ${newPrice}/${getUnitFromProductType()} as your counter offer to the buyer.`,
        actionButtonText: "Send Counter Offer",
        actionButtonClass: "bg-blue-600 hover:bg-blue-700",
      }

    case "WITHDRAW_OFFER":
      return {
        title: "Withdraw Offer",
        message: "Remove your offer from this order.",
        actionButtonText: "Withdraw Offer",
        actionButtonClass: "bg-gray-600 hover:bg-gray-700",
      }

    default:
      return {
        title: "Unknown Action",
        message: "Unknown action type",
        actionButtonText: "Proceed",
        actionButtonClass: "bg-gray-600 hover:bg-gray-700",
      }
  }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function getUnitFromProductType(): string {
  // In a real app, this would fetch from order data
  // For now, we'll use a simple mapping
  return "unit" // This should be replaced with actual unit from order context
}

// Removed unused: getOfferStatusColor
