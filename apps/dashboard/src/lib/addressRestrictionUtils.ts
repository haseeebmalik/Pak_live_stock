/**
 * Utility functions for farm address change restrictions
 */

/**
 * Check if farm address changes are restricted (within 30 days of last update)
 * @param lastAddressUpdate - ISO string of last address update
 * @returns Object with restriction status and remaining days
 */
export function checkAddressRestriction(lastAddressUpdate?: string) {
  if (!lastAddressUpdate) {
    return {
      isRestricted: false,
      remainingDays: 0,
      canChange: true,
      message: null,
    }
  }

  const lastUpdate = new Date(lastAddressUpdate)
  const now = new Date()
  const daysSinceUpdate = Math.floor(
    (now.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60 * 24)
  )
  const remainingDays = Math.max(0, 30 - daysSinceUpdate)
  const isRestricted = remainingDays > 0

  return {
    isRestricted,
    remainingDays,
    canChange: !isRestricted,
    message: isRestricted
      ? `Address changes are restricted for ${remainingDays} more days (last updated ${daysSinceUpdate} days ago)`
      : null,
  }
}

/**
 * Format the restriction message for display
 */
export function getRestrictionMessage(
  lastAddressUpdate?: string
): string | null {
  const restriction = checkAddressRestriction(lastAddressUpdate)
  return restriction.message
}

/**
 * Check if address fields should be disabled
 */
export function shouldDisableAddressFields(
  lastAddressUpdate?: string
): boolean {
  return checkAddressRestriction(lastAddressUpdate).isRestricted
}
