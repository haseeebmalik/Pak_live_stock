# Marketing Site Order Actions Integration Guide

This guide explains the implementation of order action buttons on the marketing site and their integration with the dashboard app.

## Overview

The marketing site supports "Post a Offer" and "View Details" buttons on order cards. Following the established pattern of existing signin buttons:

1. Marketing site redirects to dashboard with orderId in URL path (not query params)
2. Dashboard public page receives orderId, stores in localStorage, and handles auth
3. Dashboard middleware handles authentication and routing
4. Post-signin redirect checks localStorage and redirects to appropriate page

## Architecture

### URL Pattern

- **Post a Offer**: `/signin/orderId/[orderId]/offer`
- **View Details**: `/signin/orderId/[orderId]/details`

This uses URL path segments instead of query parameters for better browser compatibility.

### Flow Diagram

```
Marketing Site                    Dashboard App
─────────────────                 ───────────────
User clicks button
    │
    ├─> Redirect to /signin/orderId/[orderId]/[action]
    │
    └─────────────────────────────> Public page receives orderId
                                        │
                                        ├─> Store in localStorage
                                        │
                                        ├─> Check auth status
                                        │
                                        ├─> If authenticated:
                                        │   └─> Redirect to target page
                                        │
                                        └─> If not authenticated:
                                            └─> Redirect to /signin
                                                │
                                                └─> User signs in
                                                    │
                                                    └─> PostSigninRedirect checks localStorage
                                                        │
                                                        └─> Redirect to target page
```

## Files Added/Modified

### Marketing Site (`apps/marketing/`)

1. **`src/lib/auth.ts`** - Simplified auth utilities with URL-based redirects
2. **`src/hooks/useOrderActions.ts`** - Order action handlers
3. **`src/app/(landing)/_components/MarketplaceOrdersFeed/MarketplaceOrdersFeed.tsx`** - Wrapper component

### Dashboard App (`apps/dashboard/`)

1. **`src/app/[locale]/(auth)/signin/orderId/[orderId]/[action]/page.tsx`** - Public page that handles orderId from URL
2. **`src/lib/marketing-auth.ts`** - localStorage utilities for dashboard
3. **`src/components/PostSigninRedirect/PostSigninRedirect.tsx`** - Post-signin redirect handler
4. **`src/app/[locale]/(auth)/signin/page.tsx`** - Updated to include PostSigninRedirect
5. **`src/middleware.ts`** - Updated to allow public route pattern

## How It Works

### Step 1: Marketing Site Redirect

When user clicks "Post a Offer" or "View Details":
- Marketing site redirects to: `${appBaseUrl}signin/orderId/${orderId}/${action}`
- No localStorage operations on marketing site
- No authentication checks on marketing site

### Step 2: Dashboard Public Page

The public page at `/signin/orderId/[orderId]/[action]`:
1. Extracts `orderId` and `action` from URL params
2. Stores action data in localStorage on dashboard side
3. Checks authentication status using `useSession`
4. Redirects based on auth status:
   - **Authenticated**: Direct redirect to target page
   - **Not authenticated**: Redirect to `/signin`

### Step 3: Post-Signin Redirect

After successful signin:
- `PostSigninRedirect` component checks localStorage
- If pending action found, redirects to:
  - **Offer**: `/en/seller/orders/${orderId}/negotiate`
  - **Details**: `/en/client/orders/${orderId}`
- Clears localStorage after redirect

## Target Routes

- **Post a Offer**: `/en/seller/orders/[orderId]/negotiate` (SellerNegotiationPanel with SimpleOfferForm)
- **View Details**: `/en/client/orders/[orderId]` (Client order details page)

## Middleware Configuration

The middleware has been updated to allow the public route:
```typescript
/^\/[^/]+\/signin\/orderId\/[^/]+\/[^/]+$/
```

This matches patterns like `/en/signin/orderId/ORD_123/offer` or `/en/signin/orderId/ORD_123/details`.

## localStorage Structure

The localStorage stores data in this format:
```json
{
  "orderId": "ORD_123",
  "action": "offer" | "details",
  "timestamp": 1234567890
}
```

- **Key**: `pak-livestock-pending-action`
- **Expiry**: 24 hours
- **Location**: Dashboard app localStorage only (not marketing site)

## Security Considerations

1. **Public Route**: The `/signin/orderId/...` route is public and accessible without authentication
2. **Middleware Protection**: All target routes are protected by middleware
3. **Action Expiration**: Stored actions expire after 24 hours
4. **Data Validation**: Both pages validate localStorage data before using it
5. **No Marketing Auth Checks**: Marketing site performs no authentication checks (public page)

## Testing

Test these scenarios:

1. **Unauthenticated user clicks "Post a Offer"**
   - Should redirect to `/signin/orderId/[orderId]/offer`
   - Should store in localStorage
   - Should redirect to `/signin`
   - After signin, should redirect to `/en/seller/orders/[orderId]/negotiate`

2. **Unauthenticated user clicks "View Details"**
   - Should redirect to `/signin/orderId/[orderId]/details`
   - Should store in localStorage
   - Should redirect to `/signin`
   - After signin, should redirect to `/en/client/orders/[orderId]`

3. **Authenticated user clicks buttons**
   - Should redirect directly to appropriate dashboard page
   - No signin required

4. **Expired actions**
   - Actions older than 24 hours should be ignored
   - User should stay on dashboard home after signin

## Troubleshooting

### Common Issues

1. **Route not found (404)**
   - Verify folder structure: `apps/dashboard/src/app/[locale]/(auth)/signin/orderId/[orderId]/[action]/page.tsx`
   - Check middleware includes the route pattern

2. **Redirects not working**
   - Check localStorage in browser DevTools
   - Verify `PostSigninRedirect` component is included in signin page
   - Check console for errors

3. **Infinite redirect loop**
   - Ensure middleware allows the route as public
   - Verify authentication check logic

### Debug Mode

Add console logs to debug:
```typescript
// In OrderSigninRedirectPage
console.log('OrderId:', orderId, 'Action:', action)

// In PostSigninRedirect
console.log('Pending action:', getAndClearOrderAction())
```

## Benefits of This Approach

1. **Browser Compatibility**: URL path segments work better than query params
2. **Consistency**: Matches existing marketing site button patterns
3. **Security**: All auth handled by proven dashboard middleware
4. **Clean Separation**: Marketing site is truly public, dashboard handles auth
5. **Maintainability**: Single source of truth for auth logic
