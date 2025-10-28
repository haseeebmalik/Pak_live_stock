# Activity Filtering Setup

## Overview

The buyer activities API now properly filters activities based on the `ALLOWED_ORDER_ACTIVITY_TYPES` environment variable. This ensures that only the specified activity types are returned from the API, providing better control over what activities are shown to users.

## Environment Variable Configuration

Set the following environment variable in your `.env` file:

```env
ALLOWED_ORDER_ACTIVITY_TYPES=["ORDER_CANCELLED","ORDER_CONFIRMED","ORDER_DISPATCHED","ORDER_ARRIVED","ORDER_DELIVERED"]
```

### Format
- Must be a valid JSON array of strings
- Each string must be a valid `ActivityType` enum value from the database schema
- If not set or invalid, all activities will be returned (no filtering)

### Valid Activity Types
Based on the current database schema, the valid activity types are:
- `ORDER_CANCELLED`
- `ORDER_CONFIRMED`
- `ORDER_DISPATCHED`
- `ORDER_ARRIVED`
- `ORDER_DELIVERED`
- `CONTRACT_CONFIRMED`
- `CONTRACT_PAUSED`
- `CONTRACT_CANCELLED`
- `CONTRACT_TERMINATED`
- `CONTRACT_EXTENSION_REQUESTED`
- `CONTRACT_EXTENSION_ACCEPTED`
- `CONTRACT_EXTENSION_REJECTED`

## Implementation Details

### Backend Changes
1. **New API Endpoint**: `api.buyer.getActivities` - Fetches activities with server-side filtering
2. **Repository Method**: `getActivities()` - Filters activities based on environment variable
3. **Environment Parsing**: `getAllowedActivityTypes()` - Safely parses and validates the environment variable

### Frontend Changes
1. **Updated Component**: `OrderActivities.tsx` now uses the new activities API
2. **Removed Client-Side Filtering**: No longer filters activities on the frontend
3. **Better Performance**: Server-side filtering reduces data transfer and improves performance

### Key Features
- **Server-Side Filtering**: Activities are filtered at the database level
- **Pagination Support**: The API supports pagination with `page` and `limit` parameters
- **Security**: Only returns activities for orders belonging to the authenticated buyer
- **Independent Orders Only**: Excludes contract-generated orders to avoid duplicates
- **Error Handling**: Gracefully handles invalid environment variable values

## Usage

The activities API is now used in the buyer dashboard:

```typescript
const { data: activitiesData, isLoading } = api.buyer.getActivities.useQuery({
  page: 1,
  limit: 20,
})
```

The API returns activities that are already filtered based on the environment variable, so no additional filtering is needed on the frontend.
