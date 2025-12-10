# Testing Token Expiration & UNAUTHORIZED Error Handling

## Quick Testing Methods

### Method 1: Clear Session Cookie (Easiest - Recommended)

**Steps:**
1. Open your browser's Developer Tools (F12)
2. Go to **Application** tab (Chrome) or **Storage** tab (Firefox)
3. Navigate to **Cookies** → Your domain (e.g., `localhost:3000`)
4. Find the cookie named `next-auth.session-token` (or `__Secure-next-auth.session-token` in production)
5. **Delete** this cookie
6. Refresh the page or trigger any API call
7. You should see the "Session Expired" message and redirect to signin

**Alternative - Using Console:**
```javascript
// In browser console
document.cookie.split(";").forEach(c => {
  if (c.trim().startsWith("next-auth.session-token")) {
    document.cookie = c.trim() + "=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/";
  }
});
location.reload();
```

### Method 2: Temporarily Reduce Token Expiration (For Development)

**Steps:**
1. Open `packages/auth/src/auth/authOptions.ts`
2. Temporarily change the `maxAge` values:

```typescript
session: {
  strategy: "jwt",
  maxAge: 60, // 60 seconds instead of 30 days
},
jwt: {
  maxAge: 60, // 60 seconds instead of 30 days
  secret: process.env.NEXTAUTH_SECRET,
},
```

3. Sign in again
4. Wait 60 seconds
5. Trigger any API call
6. You should see the expiration handling in action
7. **Remember to revert** the changes after testing!

### Method 3: Use Browser DevTools to Expire Cookie

**Steps:**
1. Open Developer Tools → Application → Cookies
2. Find `next-auth.session-token`
3. Edit the cookie and set **Expires** to a past date (e.g., yesterday)
4. Save
5. Refresh page or make an API call
6. Should trigger UNAUTHORIZED error

### Method 4: Create a Test Endpoint (For Automated Testing)

Create a test API route that simulates UNAUTHORIZED:

**File:** `apps/dashboard/src/app/api/test-unauthorized/route.ts`
```typescript
import { NextResponse } from "next/server"
import { TRPCError } from "@trpc/server"

export async function GET() {
  // Simulate UNAUTHORIZED error
  throw new TRPCError({ code: "UNAUTHORIZED" })
}
```

Then call this endpoint from your app to test the error handling.

### Method 5: Use Sign Out Function

**Steps:**
1. In browser console, run:
```javascript
fetch('/api/auth/signout', { method: 'POST' })
  .then(() => {
    // Now try to make any API call
    // It should trigger UNAUTHORIZED
  })
```

2. Or use the sign out button in your app
3. Then try to access any protected route or make an API call

### Method 6: Modify Session in Database (Advanced)

If you want to test with actual expired tokens:

1. Find your session in the database
2. Update the `expires` field to a past date
3. Clear browser cookies
4. Sign in again (will create new session)
5. Manually expire the new session in DB
6. Make API call

## Testing Checklist

### ✅ Test Scenarios

1. **Query Error Handling**
   - [ ] Clear session cookie
   - [ ] Navigate to a page that uses `useQuery`
   - [ ] Verify "Session Expired" message appears
   - [ ] Verify redirect to signin page
   - [ ] Verify redirect back to original page after signin

2. **Mutation Error Handling**
   - [ ] Clear session cookie
   - [ ] Fill out a form and submit
   - [ ] Verify "Session Expired" message appears
   - [ ] Verify redirect to signin page
   - [ ] Verify redirect back to original page after signin

3. **Multiple API Calls**
   - [ ] Clear session cookie
   - [ ] Trigger multiple API calls simultaneously
   - [ ] Verify only one redirect happens
   - [ ] Verify message appears only once

4. **Redirect After Signin**
   - [ ] Clear session cookie
   - [ ] Navigate to `/en/client/orders/123`
   - [ ] Trigger UNAUTHORIZED error
   - [ ] Sign in
   - [ ] Verify redirect back to `/en/client/orders/123`

5. **Already on Signin Page**
   - [ ] Clear session cookie
   - [ ] Navigate to `/en/signin`
   - [ ] Trigger API call (if any)
   - [ ] Verify no duplicate redirects

6. **Protected Route Navigation**
   - [ ] Clear session cookie
   - [ ] Try to navigate to protected route
   - [ ] Verify middleware redirects to signin
   - [ ] (This should work independently of our new error handling)

## Quick Test Script

Add this to your browser console for quick testing:

```javascript
// Test UNAUTHORIZED error handling
async function testUnauthorized() {
  // Clear session
  document.cookie.split(";").forEach(c => {
    if (c.trim().startsWith("next-auth.session-token")) {
      document.cookie = c.trim() + "=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/";
    }
  });
  
  console.log("Session cleared. Now try to:");
  console.log("1. Navigate to a protected route");
  console.log("2. Click a button that triggers an API call");
  console.log("3. Submit a form");
  console.log("You should see 'Session Expired' message and redirect to signin");
}

// Run: testUnauthorized()
```

## Recommended Testing Flow

1. **Start with Method 1** (Clear Cookie) - Easiest and fastest
2. **Use Method 2** (Temporary Expiration) - For testing the full expiration flow
3. **Test all scenarios** from the checklist above
4. **Verify redirect after signin** works correctly

## Notes

- The error handling works for both **queries** and **mutations**
- The redirect URL is stored in `localStorage` as `redirectAfterSignin`
- After signin, `PostSigninRedirect` component handles the redirect back
- The message shows for 3 seconds before redirect (2 second delay + toast duration)

