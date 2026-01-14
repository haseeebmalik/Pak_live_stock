/**
 * Free Orders Configuration
 *
 * These constants control the free orders system for buyers:
 * - FREE_ORDERS_ON_SIGNUP: Number of free orders given to buyers when they complete onboarding
 * - FREE_ORDERS_AFTER_EVERY_X_COMPLETED: After every X completed orders, buyers get free orders
 * - FREE_ORDERS_REWARD_COUNT: Number of free orders given after reaching the threshold
 *
 * Note: Updating these values only affects future signups/rewards, not existing users' free orders.
 */

/**
 * Number of free orders given to buyers when they complete onboarding
 * This value can be updated to change the number of free orders for new signups
 */
export const FREE_ORDERS_ON_SIGNUP = 10

/**
 * After every X completed orders, buyers receive free orders as a reward
 * Currently set to 15 completed orders
 */
export const FREE_ORDERS_AFTER_EVERY_X_COMPLETED = 15

/**
 * Number of free orders given as a reward after reaching the threshold
 * Currently set to 2 free orders
 */
export const FREE_ORDERS_REWARD_COUNT = 2
