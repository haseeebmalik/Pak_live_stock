import { ReportCategory, ReportType } from "@package/db"

/**
 * Static report categories available for buyers when reporting sellers
 */
export const BUYER_REPORT_CATEGORIES: ReportCategory[] = [
  // Product/Service Issues
  ReportCategory.QUALITY_ISSUE, // Damaged/defective products
  ReportCategory.DELIVERY_ISSUE, // Late delivery, wrong address, etc.
  ReportCategory.QUANTITY_ISSUE, // Incorrect quantity delivered
  ReportCategory.PRICING_DISPUTE, // Price disagreement, overcharging
  ReportCategory.NON_DELIVERY, // Seller didn't deliver as promised
  ReportCategory.MISREPRESENTATION, // Product not as described
  ReportCategory.CONTRACT_BREACH, // Violating agreed terms

  // Behavioral Issues
  ReportCategory.COMMUNICATION, // Poor communication, unresponsive
  ReportCategory.UNPROFESSIONAL, // Rude behavior, inappropriate conduct
  ReportCategory.FRAUD_CONCERN, // Suspected fraudulent activity
  ReportCategory.POLICY_VIOLATION, // Terms of service violations
]

/**
 * Static report categories available for sellers when reporting buyers
 */
export const SELLER_REPORT_CATEGORIES: ReportCategory[] = [
  // Behavioral Issues
  ReportCategory.COMMUNICATION, // Poor communication, unresponsive
  ReportCategory.UNPROFESSIONAL, // Rude behavior, inappropriate conduct
  ReportCategory.FRAUD_CONCERN, // Suspected fraudulent activity
  ReportCategory.POLICY_VIOLATION, // Terms of service violations

  // Buyer-specific Issues
  ReportCategory.PAYMENT_ISSUE, // Late payment, payment disputes
  ReportCategory.FALSE_CLAIMS, // Buyer making false damage/quality claims
  ReportCategory.HARASSMENT, // Buyer harassing seller
]

/**
 * Get available categories based on report type
 */
export function getAvailableCategories(
  reportType: ReportType
): ReportCategory[] {
  switch (reportType) {
    case ReportType.BUYER_REPORTS_SELLER:
      return BUYER_REPORT_CATEGORIES
    case ReportType.SELLER_REPORTS_BUYER:
      return SELLER_REPORT_CATEGORIES
    case ReportType.MUTUAL_DISPUTE:
      // For mutual disputes, return all categories (admin handled)
      return [...BUYER_REPORT_CATEGORIES, ...SELLER_REPORT_CATEGORIES]
    default:
      return []
  }
}

/**
 * Category labels for display purposes
 */
export const CATEGORY_LABELS: Record<ReportCategory, string> = {
  // Product/Service Issues
  [ReportCategory.QUALITY_ISSUE]: "Quality Issue",
  [ReportCategory.DELIVERY_ISSUE]: "Delivery Issue",
  [ReportCategory.QUANTITY_ISSUE]: "Quantity Issue",
  [ReportCategory.PRICING_DISPUTE]: "Pricing Dispute",
  [ReportCategory.NON_DELIVERY]: "Non-Delivery",
  [ReportCategory.MISREPRESENTATION]: "Misrepresentation",
  [ReportCategory.CONTRACT_BREACH]: "Contract Breach",

  // Behavioral Issues
  [ReportCategory.COMMUNICATION]: "Communication",
  [ReportCategory.UNPROFESSIONAL]: "Unprofessional Behavior",
  [ReportCategory.FRAUD_CONCERN]: "Fraud Concern",
  [ReportCategory.POLICY_VIOLATION]: "Policy Violation",

  // Buyer-specific Issues
  [ReportCategory.PAYMENT_ISSUE]: "Payment Issue",
  [ReportCategory.FALSE_CLAIMS]: "False Claims",
  [ReportCategory.HARASSMENT]: "Harassment",

  // General
  [ReportCategory.OTHER]: "Other",
}

/**
 * Category descriptions for better user understanding
 */
export const CATEGORY_DESCRIPTIONS: Record<ReportCategory, string> = {
  // Product/Service Issues
  [ReportCategory.QUALITY_ISSUE]:
    "Damaged, defective, or poor quality products",
  [ReportCategory.DELIVERY_ISSUE]:
    "Late delivery, wrong address, or delivery problems",
  [ReportCategory.QUANTITY_ISSUE]:
    "Incorrect quantity delivered or missing items",
  [ReportCategory.PRICING_DISPUTE]: "Price disagreement or overcharging",
  [ReportCategory.NON_DELIVERY]: "Seller didn't deliver as promised",
  [ReportCategory.MISREPRESENTATION]: "Product not as described or advertised",
  [ReportCategory.CONTRACT_BREACH]: "Violating agreed terms or conditions",

  // Behavioral Issues
  [ReportCategory.COMMUNICATION]: "Poor communication or unresponsive behavior",
  [ReportCategory.UNPROFESSIONAL]: "Rude behavior or inappropriate conduct",
  [ReportCategory.FRAUD_CONCERN]: "Suspected fraudulent activity or scam",
  [ReportCategory.POLICY_VIOLATION]:
    "Terms of service or platform policy violations",

  // Buyer-specific Issues
  [ReportCategory.PAYMENT_ISSUE]:
    "Late payment, payment disputes, or payment problems",
  [ReportCategory.FALSE_CLAIMS]: "Buyer making false damage or quality claims",
  [ReportCategory.HARASSMENT]: "Buyer harassing or threatening seller",

  // General
  [ReportCategory.OTHER]: "Other issues not covered by the above categories",
}
