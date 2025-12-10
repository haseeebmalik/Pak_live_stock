# Token Expiration User Experience Analysis

## Current Token Configuration

- **Token Expiration**: 30 days (1 month)
- **Location**: `packages/auth/src/auth/authOptions.ts`
  - `session.maxAge: 30 * 24 * 60 * 60` (30 days)
  - `jwt.maxAge: 30 * 24 * 60 * 60` (30 days)

## Current User Experience When Token Expires

### Scenario 1: User Navigating to Protected Routes
**What Happens:**
1. User tries to access a protected route (e.g., `/en/client/orders`)
2. Middleware checks for token using `getToken()` from NextAuth
3. If token is expired or invalid, `getToken()` returns `null`
4. Middleware redirects user to `/signin` page
5. **User Experience**: ✅ **Good** - User is automatically redirected to sign in

**Code Location**: `apps/dashboard/src/middleware.ts` (lines 132-138)

### Scenario 2: User Making API Calls with Expired Token
**What Happens:**
1. User is on a page (token expired but page already loaded)
2. User triggers an action that makes an API call (e.g., clicking a button, submitting a form)
3. TRPC protected procedure checks for session
4. If no session exists, throws `TRPCError({ code: "UNAUTHORIZED" })`
5. Error is caught by global error handler in `TRPCReactProvider`
6. Generic error toast is shown: "Oops, something went wrong!" with error message
7. **User Experience**: ❌ **Poor** - User sees a generic error and doesn't understand they need to sign in again

**Code Locations:**
- Error thrown: `packages/api/src/trpc.ts` (line 96)
- Error handling: `apps/dashboard/src/lib/trpc/react.tsx` (lines 50-69)

### Scenario 3: User Has Active Session but Token Expires During Use
**What Happens:**
1. User is actively using the application
2. Token expires (after 30 days of inactivity or exactly 30 days after login)
3. Next API call fails with UNAUTHORIZED
4. Generic error toast appears
5. User may lose unsaved work or data
6. **User Experience**: ❌ **Poor** - No warning, sudden error, potential data loss

### Scenario 4: Session Refresh for OAuth Users (Google)
**What Happens:**
1. For Google OAuth users, there's a refresh token mechanism
2. If access token expires, `refreshAccessToken()` is called in session callback
3. If refresh fails, `session.error = "RefreshAccessTokenError"` is set
4. **User Experience**: ⚠️ **Unknown** - No client-side handling for `RefreshAccessTokenError` found

**Code Location**: `packages/auth/src/auth/authOptions.ts` (lines 507-555)

## Issues Identified

### 1. **No Proactive Warning Before Expiration**
- Users are not warned that their session will expire soon
- No countdown or notification before the 30-day expiration

### 2. **Poor Error Messaging for UNAUTHORIZED Errors**
- Generic error toast: "Oops, something went wrong!"
- Users don't understand they need to sign in again
- No clear call-to-action

### 3. **No Automatic Redirect on UNAUTHORIZED**
- When API calls fail with UNAUTHORIZED, user stays on the same page
- User sees error but doesn't know what to do next
- Should automatically redirect to signin page

### 4. **Potential Data Loss**
- If user is filling a form or has unsaved work, expiration causes error
- No way to save work before redirect
- No warning before expiration

### 5. **No Handling of RefreshAccessTokenError**
- OAuth refresh token errors are set but not handled client-side
- Users may not know their OAuth session has issues

### 6. **No Session Status Monitoring**
- No periodic check of session validity
- No detection of expired sessions before API calls

## Recommended Improvements

### Priority 1: Improve UNAUTHORIZED Error Handling

**Action**: Update TRPC error handling to detect UNAUTHORIZED errors and redirect to signin

**Location**: `apps/dashboard/src/lib/trpc/react.tsx`

**Changes Needed**:
1. Check if error is TRPCError with code "UNAUTHORIZED"
2. Show a user-friendly message: "Your session has expired. Please sign in again."
3. Automatically redirect to signin page after a short delay
4. Store current URL for redirect after signin (optional)

### Priority 2: Add Session Expiration Warning

**Action**: Warn users before session expires (e.g., 1 day before)

**Implementation Options**:
1. Check token expiration time in `useAuth` hook
2. Show a banner/notification when session is about to expire
3. Allow user to extend session or acknowledge warning

### Priority 3: Handle RefreshAccessTokenError

**Action**: Detect and handle OAuth refresh token errors

**Location**: Client-side session monitoring

**Changes Needed**:
1. Check `session.error === "RefreshAccessTokenError"` in `useAuth` or session provider
2. Show appropriate message and redirect to signin
3. Optionally attempt to re-authenticate with OAuth provider

### Priority 4: Add Session Status Monitoring

**Action**: Periodically check session validity

**Implementation**:
1. Use NextAuth's `useSession` with `refetchInterval`
2. Detect when session becomes unauthenticated
3. Show warning or redirect proactively

### Priority 5: Preserve User Context on Expiration

**Action**: Save user's current page/state before redirect

**Implementation**:
1. Store current URL in localStorage before redirect
2. After signin, redirect back to original page
3. Optionally save form data in localStorage

## Implementation Example

### Enhanced Error Handling in TRPC Provider

```typescript
// apps/dashboard/src/lib/trpc/react.tsx
import { TRPCError } from "@trpc/server"
import { signOut } from "next-auth/react"
import { useRouter } from "next/navigation"

// In createQueryClient:
queryCache: new QueryCache({
  onError: (error) => {
    // Check if it's an UNAUTHORIZED error
    if (error instanceof TRPCError && error.code === "UNAUTHORIZED") {
      // Store current URL for redirect after signin
      if (typeof window !== "undefined") {
        localStorage.setItem("redirectAfterSignin", window.location.pathname)
      }
      
      toast({
        variant: "destructive",
        title: "Session Expired",
        description: "Your session has expired. Redirecting to sign in...",
        duration: 3000,
      })
      
      // Redirect after short delay
      setTimeout(() => {
        signOut({ callbackUrl: "/signin" })
      }, 2000)
      return
    }
    
    // Handle other errors normally
    featureFlags.toast &&
      toast({
        variant: "destructive",
        title: "Oops, something went wrong!",
        description: error.message,
      })
  },
}),
```

### Session Expiration Warning Component

```typescript
// apps/dashboard/src/components/SessionExpirationWarning.tsx
"use client"

import { useSession } from "next-auth/react"
import { useEffect, useState } from "react"
import { useToast } from "@package/ui/toast"

export function SessionExpirationWarning() {
  const { data: session } = useSession()
  const { toast } = useToast()
  const [hasWarned, setHasWarned] = useState(false)

  useEffect(() => {
    if (!session?.expires || hasWarned) return

    const expirationTime = new Date(session.expires).getTime()
    const now = Date.now()
    const timeUntilExpiration = expirationTime - now
    const oneDayInMs = 24 * 60 * 60 * 1000

    // Warn 1 day before expiration
    if (timeUntilExpiration > 0 && timeUntilExpiration < oneDayInMs) {
      const daysLeft = Math.ceil(timeUntilExpiration / oneDayInMs)
      toast({
        title: "Session Expiring Soon",
        description: `Your session will expire in ${daysLeft} day(s). Please sign in again to continue.`,
        duration: 10000,
      })
      setHasWarned(true)
    }
  }, [session, hasWarned, toast])

  return null
}
```

## Testing Scenarios

1. **Test Token Expiration on Navigation**
   - Wait for token to expire (or manually expire in dev)
   - Try to navigate to protected route
   - Verify redirect to signin

2. **Test Token Expiration During API Call**
   - Start with valid session
   - Expire token (manually in dev)
   - Trigger API call (button click, form submit)
   - Verify error message and redirect

3. **Test Session Warning**
   - Set token to expire in < 24 hours
   - Verify warning appears
   - Verify warning doesn't appear multiple times

4. **Test OAuth Refresh Error**
   - Simulate OAuth refresh failure
   - Verify error handling and redirect

## Summary

**Current State**: 
- ✅ Navigation protection works well
- ❌ API error handling is poor
- ❌ No proactive warnings
- ❌ No graceful degradation

**Recommended Priority**:
1. Fix UNAUTHORIZED error handling (immediate impact)
2. Add session expiration warning (better UX)
3. Handle OAuth refresh errors (complete coverage)
4. Add session monitoring (proactive detection)

