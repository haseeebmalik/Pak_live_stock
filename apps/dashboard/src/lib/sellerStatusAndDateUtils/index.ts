/**
 * Seller Status and Date Utilities
 * Centralized utilities for seller dashboard components
 * Prevents hydration errors with consistent date formatting
 */

// Export order utilities
export * from "./orderUtils"

// Export bid utilities (avoid name conflicts with orderUtils)
export {
  SellerBidStatus,
  SELLER_BID_STATUS_CONFIG,
  getSellerBidStatusConfig,
  getSellerBidBadgeClass,
  getSellerBidStatusText,
  getSellerBidDescription,
  getSellerBidActionText,
  getSellerBidIcon,
  getSellerBidPriority,
  // intentionally not re-exporting isSellerBidActive / isSellerBidSuccessful here
  isSellerBidFinal,
  canSellerWithdrawBid,
  canSellerRespondToCounter,
  isBidExpired,
  getBidTimeRemaining,
  determineSellerBidStatus,
} from "./bidUtils"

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
