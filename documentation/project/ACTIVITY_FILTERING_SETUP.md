# Activity Filtering Setup

## Overview

Both buyer and seller activities APIs now properly filter activities based on environment variables. This ensures that only the specified activity types are returned from the API, providing better control over what activities are shown to users.

## Environment Variable Configuration

Set the following environment variables in your `.env` file:

### Buyer Activities
```env
ALLOWED_BUYER_ORDER_ACTIVITY_TYPES
```

### Seller Activities
```env
ALLOWED_SELLER_ORDER_ACTIVITY_TYPES
```

### Format
- Must be a valid JSON array of strings
- Each string must be a valid `ActivityType` enum value from the database schema
- **Buyer**: If not set or invalid, all activities will be returned (no filtering)
- **Seller**: If not set or invalid, returns empty array (no activities will be shown)

### Valid Activity Types
Based on the current database schema, the valid activity types are:

**Order Activities:**
- `ORDER_CANCELLED`
- `ORDER_CONFIRMED`
- `ORDER_DISPATCHED`
- `ORDER_ARRIVED`
- `ORDER_DELIVERED`

**Buyer Transport Activities:**
- `BUYER_ON_WAY` - Buyer is on the way with own vehicle
- `BUYER_ARRIVED` - Buyer has arrived at seller/farm or pickup point

**Offer Activities:**
- `OFFER_SUBMITTED` (buyer side only)
- `OFFER_ACCEPTED` (both sides)
- `OFFER_COUNTERED` (seller side only)

`

## Implementation Details

### Backend Changes

#### Buyer Activities
1. **API Endpoint**: `api.buyer.getActivities` - Fetches activities with server-side filtering
2. **Repository Method**: `buyerRepository.getActivities()` - Filters activities based on `ALLOWED_BUYER_ORDER_ACTIVITY_TYPES`
3. **Environment Parsing**: `getAllowedActivityTypes()` - Safely parses and validates the environment variable

#### Seller Activities
1. **API Endpoint**: `api.seller.getActivities` - Fetches activities with server-side filtering
2. **Repository Method**: `sellerRepository.getActivities()` - Filters activities based on `ALLOWED_SELLER_ORDER_ACTIVITY_TYPES`
3. **Environment Parsing**: `getAllowedActivityTypes()` - Safely parses and validates the environment variable
4. **Default Behavior**: If environment variable is not set or empty, returns empty array (no activities will be shown). All activity types must be explicitly configured via the environment variable.

### Frontend Changes
1. **Buyer Component**: `OrderActivities.tsx` uses `api.buyer.getActivities`
2. **Seller Component**: `SellerOrderActivities.tsx` uses `api.seller.getActivities`
3. **Server-Side Filtering**: All filtering is done server-side for better performance

### Key Features

#### Common Features (Both Buyer & Seller)
- **Server-Side Filtering**: Activities are filtered at the database level
- **Pagination Support**: Both APIs support pagination with `page` and `limit` parameters
- **Independent Orders Only**: Excludes contract-generated orders to avoid duplicates
- **Error Handling**: Gracefully handles invalid environment variable values

#### Buyer-Specific Features
- **Security**: Only returns activities for orders belonging to the authenticated buyer
- **OFFER_SUBMITTED Deduplication**: Shows only the latest OFFER_SUBMITTED per (orderId, performedById)
- **Order Status Filtering**: Excludes OFFER_SUBMITTED for expired or non-pending orders
- **OFFER_COUNTERED Exclusion**: OFFER_COUNTERED activities are excluded (seller-only activity)
  - Buyers are the ones who send counter offers, so they don't need to see this activity
  - They already know they sent the counter offer

#### Seller-Specific Features
- **Offer Validation**: Only shows activities for orders where seller has placed offers
- **Complex Offer Filtering**: Excludes offer activities if:
  - Order is expired or cancelled
  - Offer is expired, rejected, or withdrawn
  - Counter offer was rejected
- **Virtual Activities**: Creates OFFER_COUNTERED activities from OfferResponse table if no Activity exists

## Usage

### Buyer Activities
The activities API is used in the buyer dashboard:

```typescript
const { data: activitiesData, isLoading } = api.buyer.getActivities.useQuery({
  page: 1,
  limit: 6,
})
```

### Seller Activities
The activities API is used in the seller dashboard:

```typescript
const { data: activitiesData, isLoading } = api.seller.getActivities.useQuery({
  page: 1,
  limit: 6,
})
```

Both APIs return activities that are already filtered based on the environment variables, so no additional filtering is needed on the frontend.

## Offer Activity Filtering Rules

**Critical Rule**: No offer activities (OFFER_ACCEPTED, OFFER_COUNTERED, OFFER_SUBMITTED) are shown if:

1. **Order is expired or cancelled**
   - Order status is `ORDER_EXPIRED` or `ORDER_CANCELLED`
   - Order status is `ORDER_PENDING` but `expiresAt` has passed

2. **Offer is invalid**
   - Offer status is `OFFER_EXPIRED`
   - Offer status is `OFFER_REJECTED`
   - Offer status is `OFFER_WITHDRAWN`

3. **Counter offer was rejected**
   - If a counter offer on a offer was rejected, all offer-related activities for that offer are excluded

These rules ensure that users only see relevant, actionable activities and are not confused by activities for invalid orders or offers.
