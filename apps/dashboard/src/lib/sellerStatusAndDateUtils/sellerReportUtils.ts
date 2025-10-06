// Seller-specific report reasons and utilities
// These reasons are from the seller's perspective when reporting issues with buyers

export const SELLER_REPORT_REASONS = [
  "PAYMENT_DELAY",
  "PAYMENT_DISPUTE",
  "FALSE_QUALITY_CLAIMS",
  "HARASSMENT",
  "COMMUNICATION_ISSUES",
  "CONTRACT_VIOLATION",
  "UNREASONABLE_DEMANDS",
  "FRAUDULENT_BEHAVIOR",
  "OTHER",
] as const

export const SELLER_REPORT_REASON_LABELS: Record<string, string> = {
  PAYMENT_DELAY: "Payment Delay",
  PAYMENT_DISPUTE: "Payment Dispute",
  FALSE_QUALITY_CLAIMS: "False Quality Claims",
  HARASSMENT: "Harassment",
  COMMUNICATION_ISSUES: "Communication Issues",
  CONTRACT_VIOLATION: "Contract Violation",
  UNREASONABLE_DEMANDS: "Unreasonable Demands",
  FRAUDULENT_BEHAVIOR: "Fraudulent Behavior",
  OTHER: "Other",
}

export const SELLER_REPORT_REASON_DESCRIPTIONS: Record<string, string> = {
  PAYMENT_DELAY:
    "Buyer is consistently late with payments or not paying on time",
  PAYMENT_DISPUTE:
    "Buyer is disputing charges or refusing to pay for delivered goods",
  FALSE_QUALITY_CLAIMS:
    "Buyer is making false claims about product quality to avoid payment",
  HARASSMENT: "Buyer is being abusive, threatening, or harassing the seller",
  COMMUNICATION_ISSUES:
    "Buyer is unresponsive, difficult to reach, or not communicating properly",
  CONTRACT_VIOLATION:
    "Buyer is not following agreed contract terms or delivery requirements",
  UNREASONABLE_DEMANDS:
    "Buyer is making unreasonable demands beyond the original agreement",
  FRAUDULENT_BEHAVIOR:
    "Buyer is engaging in fraudulent activities or providing false information",
  OTHER: "Other issues not covered above",
}

export const SELLER_REPORT_CATEGORIES = {
  PAYMENT_ISSUES: ["PAYMENT_DELAY", "PAYMENT_DISPUTE"],
  BUYER_BEHAVIOR: [
    "FALSE_QUALITY_CLAIMS",
    "HARASSMENT",
    "UNREASONABLE_DEMANDS",
    "FRAUDULENT_BEHAVIOR",
  ],
  COMMUNICATION: ["COMMUNICATION_ISSUES"],
  CONTRACT: ["CONTRACT_VIOLATION"],
  OTHER: ["OTHER"],
} as const

export function getSellerReportCategory(reason: string): string {
  for (const [category, reasons] of Object.entries(SELLER_REPORT_CATEGORIES)) {
    if ((reasons as readonly string[]).includes(reason)) {
      return category
    }
  }
  return "OTHER"
}

export function getSellerReportSeverity(
  reason: string
): "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" {
  const highSeverity = ["HARASSMENT", "FRAUDULENT_BEHAVIOR", "PAYMENT_DISPUTE"]
  const mediumSeverity = [
    "FALSE_QUALITY_CLAIMS",
    "CONTRACT_VIOLATION",
    "UNREASONABLE_DEMANDS",
  ]
  const lowSeverity = ["PAYMENT_DELAY", "COMMUNICATION_ISSUES"]

  if (highSeverity.includes(reason)) return "HIGH"
  if (mediumSeverity.includes(reason)) return "MEDIUM"
  if (lowSeverity.includes(reason)) return "LOW"
  return "LOW"
}

export function getSellerReportIcon(reason: string): string {
  const iconMap: Record<string, string> = {
    PAYMENT_DELAY: "💰",
    PAYMENT_DISPUTE: "⚠️",
    FALSE_QUALITY_CLAIMS: "📋",
    HARASSMENT: "🚫",
    COMMUNICATION_ISSUES: "💬",
    CONTRACT_VIOLATION: "📄",
    UNREASONABLE_DEMANDS: "📢",
    FRAUDULENT_BEHAVIOR: "🔍",
    OTHER: "❓",
  }
  return iconMap[reason] || "❓"
}

export function getSellerReportColor(reason: string): string {
  const severity = getSellerReportSeverity(reason)
  const colorMap = {
    LOW: "text-blue-600 bg-blue-50",
    MEDIUM: "text-yellow-600 bg-yellow-50",
    HIGH: "text-orange-600 bg-orange-50",
    CRITICAL: "text-red-600 bg-red-50",
  }
  return colorMap[severity]
}

export type SellerReportReason = (typeof SELLER_REPORT_REASONS)[number]
