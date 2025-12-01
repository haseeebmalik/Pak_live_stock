/**
 * Seller Status and Date Utilities
 * Centralized utilities for seller dashboard components
 * Prevents hydration errors with consistent date formatting
 */

// Export order utilities
export * from "./orderUtils"

// Export offer utilities (avoid name conflicts with orderUtils)
export {
  SellerOfferStatus,
  SELLER_OFFER_STATUS_CONFIG,
  getSellerOfferStatusConfig,
  getSellerOfferBadgeClass,
  getSellerOfferStatusText,
  getSellerOfferDescription,
  getSellerOfferActionText,
  getSellerOfferIcon,
  getSellerOfferPriority,
  // intentionally not re-exporting isSellerOfferActive / isSellerOfferSuccessful here
  isSellerOfferFinal,
  canSellerWithdrawOffer,
  canSellerRespondToCounter,
  isOfferExpired,
  getOfferTimeRemaining,
  determineSellerOfferStatus,
} from "./offerUtils"

// Export contract utilities
export * from "./contractUtils"

// Export farm utilities
export * from "./farmUtils"

// Export status utilities
export {
  SELLER_CONTRACT_STATUS_CONFIG,
  getSellerContractStatusConfig,
  getSellerContractStatusText,
  getSellerContractBadgeClass,
  getSellerContractStatusIcon,
  getSellerContractStatusDescription,
  formatSellerCurrency,
  getSellerStatusColor,
  getSellerStatusLabel,
} from "./statusUtils"

// Export date utilities separately for specific use cases
export * from "./dateUtils"
