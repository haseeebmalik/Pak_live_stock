# Web Push Notifications - Complete Setup Guide

This guide will help you set up and use web push notifications in your Next.js application.

## Prerequisites

- Node.js 18+
- A domain with HTTPS (required for push notifications)
- VAPID keys (we'll generate these)

---

## Step 1: Generate VAPID Keys (One-Time Setup)

VAPID (Voluntary Application Server Identification) keys are like passwords for push notifications. You need to generate them **ONCE**.

### Option A: Using npx (Recommended - No Installation Needed)

Open your terminal and run:

```bash
npx web-push generate-vapid-keys
```

### Option B: Install Globally First

```bash
npm install -g web-push
web-push generate-vapid-keys
```

**What you'll get:**
```
Public Key:
BEl62iUYgUivxIkv69yViEuiBIa40HI8F7j7k...

Private Key:
gW0F8j7k...
```

**⚠️ Copy both keys - you'll need them in Step 2!**

---

## Step 2: Add Environment Variables

### 2.1 Find or Create `.env.local` file

Go to the **ROOT** of your project (same level as `package.json`):

```
Pak_live_stock/
├── .env.local          ← Create this file here (if it doesn't exist)
├── package.json
├── apps/
└── packages/
```

### 2.2 Add These 3 Lines to `.env.local`

Open `.env.local` (create it if it doesn't exist) and add:

```env
# VAPID Public Key (safe to expose in client)
NEXT_PUBLIC_VAPID_PUBLIC_KEY=YOUR_PUBLIC_KEY_HERE

# VAPID Private Key (keep secret!)
VAPID_PRIVATE_KEY=YOUR_PRIVATE_KEY_HERE

# VAPID Subject (usually your email or website URL)
VAPID_SUBJECT=mailto:your-email@example.com
# OR
VAPID_SUBJECT=https://yourdomain.com
```

**Replace:**
- `YOUR_PUBLIC_KEY_HERE` → The Public Key from Step 1
- `YOUR_PRIVATE_KEY_HERE` → The Private Key from Step 1
- `your-email@example.com` → Your actual email (or use `https://yourdomain.com`)

**Example:**
```env
NEXT_PUBLIC_VAPID_PUBLIC_KEY=BEl62iUYgUivxIkv69yViEuiBIa40HI8F7j7k...
VAPID_PRIVATE_KEY=gW0F8j7k...
VAPID_SUBJECT=mailto:admin@vitofarms.com
```

**Important Notes:**
- `.env.local` is usually in `.gitignore` (good - keeps secrets safe)
- `NEXT_PUBLIC_` prefix means it's exposed to the browser (that's OK for public key)
- `VAPID_PRIVATE_KEY` has NO prefix - it stays secret on server only

---

## Step 3: Install Packages

The `web-push` package is **already added** to `apps/dashboard/package.json`, so you just need to install it.

**From the ROOT of your project**, run:

```bash
pnpm install
```

This will:
- Install `web-push` in the dashboard app
- Install all other dependencies

**That's it!** The package is already listed in `package.json`, so `pnpm install` will handle it.

---

## Step 4: Run Database Migration

The database schema has been updated to include the `PushSubscription` table.

**From the ROOT of your project**, run:

```bash
pnpm db:push
# OR
pnpm db:migrate
```

This will:
- Add the `PushSubscription` table to your database
- Make it ready to store user push subscriptions

---

## Step 5: Register Service Worker

The service worker is located at `public/sw.js`. It will be automatically registered when you use the `PushNotificationProvider` component or the `usePushNotifications` hook.

The provider is already added to your root layout in `apps/dashboard/src/app/providers.tsx`.

---

## Step 6: Use Push Notifications in Your App

### Using the Hook

```tsx
import { usePushNotifications } from "@/hooks/usePushNotifications"

function MyComponent() {
  const { isSupported, isSubscribed, subscribe, unsubscribe, isLoading } = usePushNotifications()

  if (!isSupported) {
    return <div>Push notifications are not supported</div>
  }

  return (
    <button onClick={isSubscribed ? unsubscribe : subscribe} disabled={isLoading}>
      {isSubscribed ? "Disable" : "Enable"} Notifications
    </button>
  )
}
```

### Using the Banner Components

Two banner components are automatically displayed:

1. **InstallPwaBanner**: Shows when app can be installed as PWA
   - Appears in browser mode for supported devices
   - Provides install instructions for iOS users
   - Automatically hides once app is installed
   - **Reappears after uninstallation** - detects when app is uninstalled and shows banner again

2. **PushNotificationBanner**: Shows when notifications can be enabled
   - Only appears in standalone mode (after PWA installation)
   - Provides role-specific messaging for buyers/sellers
   - Automatically hides once notifications are enabled
   - **Hides if permission is denied** - won't show if user has blocked notifications (must enable manually in settings)

This ensures the correct flow: Install PWA first, then enable notifications.

### Auto-Subscribe & Auto-Sync Features

The system automatically handles subscription synchronization:

1. **Auto-Subscribe on Page Load**:
   - If permission is already granted (from browser/OS settings) but no subscription exists
   - System automatically creates browser subscription
   - Automatically saves to database
   - No user interaction needed

2. **Auto-Sync Between Browser and Database**:
   - On every page load, system checks both:
     - Browser subscription (local service worker)
     - Database subscription (via API)
   - If browser subscription exists but not in database → Auto-saves to database
   - If database subscription exists but not in browser → Auto-re-subscribes
   - Ensures both are always in sync

3. **Multi-Device Support**:
   - Each device has its own unique subscription endpoint
   - User can subscribe on multiple devices independently
   - Each device subscription is stored separately in database
   - Notifications are sent to all subscribed devices for the user

4. **Prevents Infinite Loops**:
   - Uses ref flags to prevent multiple sync attempts
   - Only syncs if subscription doesn't exist in target location
   - Non-blocking errors (won't break user experience)

---

## Step 7: Send Push Notifications

### From API Routes

```typescript
import { sendPushNotificationToUser } from "@/lib/push-notification-service"

// Send to a specific user
await sendPushNotificationToUser(userId, {
  title: "New Order",
  body: "You have a new order!",
  url: "/orders/123",
  icon: "/logo.svg",
})
```

### From tRPC Procedures

```typescript
import { sendPushNotificationToUser } from "@/lib/push-notification-service"

export const orderRouter = createTRPCRouter({
  createOrder: protectedProcedure.mutation(async ({ ctx, input }) => {
    // Create order...
    const order = await createOrder(input)

    // Send push notification
    await sendPushNotificationToUser(ctx.session.user.id, {
      title: "Order Created",
      body: `Your order #${order.id} has been created`,
      url: `/orders/${order.id}`,
    })

    return order
  }),
})
```

---

## API Endpoints Reference

### POST /api/push/subscribe

Subscribe the current user to push notifications.

**Request Body:**
```json
{
  "endpoint": "https://fcm.googleapis.com/...",
  "keys": {
    "p256dh": "...",
    "auth": "..."
  },
  "userAgent": "Mozilla/5.0..." // Optional
}
```

**Behavior:**
- Creates new subscription if endpoint doesn't exist
- Updates existing subscription if endpoint exists for same user
- Returns error if endpoint exists for different user

### POST /api/push/check-device

Check if the current device's subscription exists in the database.

**Request Body:**
```json
{
  "endpoint": "https://fcm.googleapis.com/..."
}
```

**Response:**
```json
{
  "exists": true,
  "subscription": {
    "id": "...",
    "endpoint": "...",
    "userId": "..."
  }
}
```

**Used for:** Auto-sync functionality to verify if browser subscription is saved in database.

### DELETE /api/push/unsubscribe

Unsubscribe the current user from push notifications.

**Request Body:**
```json
{
  "endpoint": "https://fcm.googleapis.com/..." // Optional: omit to unsubscribe all
}
```

**Behavior:**
- If endpoint provided: Removes only that device's subscription
- If endpoint omitted: Removes all subscriptions for the user

---

## Testing

### Local Development

Push notifications require HTTPS. For local development, you can:
- Use a tool like [ngrok](https://ngrok.com/) to create an HTTPS tunnel
- Use [localhost.run](https://localhost.run/) for a quick tunnel
- Configure your local environment to use HTTPS

### Test Subscription

**Manual Subscription:**
```typescript
const { subscribe } = usePushNotifications()
await subscribe()
```

**Auto-Subscribe Test:**
1. Enable notifications in browser/OS settings (don't click banner)
2. Reload page
3. System should auto-subscribe and save to database
4. Check browser console and network tab for auto-subscribe activity

**Auto-Sync Test:**
1. Subscribe normally (creates browser + database subscription)
2. Delete subscription from database manually
3. Reload page
4. System should detect missing DB entry and auto-sync (re-save to database)

### Test Sending (from server)

```typescript
await sendPushNotificationToUser(userId, {
  title: "Test",
  body: "This is a test notification",
})
```

### Testing Scenarios

**Scenario 1: Normal Flow**
- User clicks "Enable Notifications" banner
- Grants permission
- Subscription created in browser and database
- Banner disappears

**Scenario 2: Permission from Browser Settings**
- User enables notifications in browser settings (not via banner)
- Reloads page
- System auto-subscribes (creates browser subscription)
- System auto-saves to database
- Banner disappears (user is now subscribed)

**Scenario 3: Browser Subscription Exists, Not in DB**
- User has browser subscription but database entry was deleted
- Reloads page
- System detects missing DB entry
- Auto-syncs: saves browser subscription to database

**Scenario 4: Permission Denied**
- User denies/ignores notification permission
- Banner does NOT show (can't re-request once denied)
- User must enable manually in browser/OS settings

**Scenario 5: Multiple Devices**
- User subscribes on Device A → Creates subscription A in database
- User subscribes on Device B → Creates subscription B in database
- Both devices receive notifications
- Each device has unique endpoint

---

## Quick Setup Checklist

- [ ] Generated VAPID keys (`npx web-push generate-vapid-keys`)
- [ ] Created/updated `.env.local` with 3 variables
- [ ] Ran `pnpm install` from project root
- [ ] Ran `pnpm db:push` to update database
- [ ] Added `PushNotificationProvider` to root layout
- [ ] Restarted dev server (`pnpm dev`)

---

## Browser Support & Platform Requirements

### Push Notifications Support:
- **Chrome/Edge**: Full support (Windows, macOS, Android)
- **Firefox**: Full support (Windows, macOS, Android)  
- **Safari**: macOS 16+, iOS 16.4+ (with PWA installation required)
- **Opera**: Full support

### Platform-Specific Requirements:

#### iOS Safari:
- ❗ **Must install PWA first** (Add to Home Screen)
- ❗ **Must open from home screen** (standalone mode)
- ❌ **Won't work in Safari browser**

#### Android/Chrome:
- ✅ Works in browser and PWA
- ✅ No installation required (but recommended)

#### Current Implementation:
- **Install banner** shows first (get PWA installed)
- **Notification banner** shows only in standalone mode
- **Ensures correct flow** on all platforms

---

## Troubleshooting

### "VAPID keys not configured"
- Check `.env.local` exists and has all 3 variables
- Make sure variable names are EXACT (case-sensitive)
- Restart your dev server after adding env vars

### "web-push not found"
- Run `pnpm install` from project root
- Check `apps/dashboard/package.json` has `"web-push": "^3.6.7"`

### "PushSubscription table doesn't exist"
- Run `pnpm db:push` from project root
- Check database connection in `.env.local`

### "Push notifications are not supported"
- Ensure you're using HTTPS (required for push notifications)
- Check that your browser supports the Push API
- Make sure the service worker is registered

### "Notification permission denied"
- User has blocked notifications in browser/OS settings
- Banner will **not show** if permission is denied (browser won't allow re-requesting)
- User must manually enable notifications in:
  - Browser settings (chrome://settings/content/notifications)
  - Windows Settings → Notifications → VitoFarms (for PWA)

### Notifications not appearing
- Check browser console for errors
- Verify service worker is registered and active
- Check that subscription was saved to database (auto-sync should handle this)
- Verify VAPID keys are correct
- Check Windows notification settings (if using PWA on Windows)
- Verify permission is "granted" (not "denied" or "default")

### Banner not appearing
- **Must be in standalone mode** (PWA installed and opened from home screen)
- Check console for debug logs: `Push Notification Banner Debug`
- Verify permission is not "denied" (banner hides if denied)
- Check if already subscribed (`isSubscribed` should be false)
- Ensure push notifications are supported in browser

### Auto-subscribe not working
- Verify permission is actually "granted" (check browser console)
- Check network tab for API calls to `/api/push/subscribe`
- Verify VAPID keys are configured correctly
- Check console for errors during auto-subscribe
- Ensure service worker is registered

---

## How Auto-Subscribe & Auto-Sync Works

### On Page Load

1. **Check Permission**: System checks `Notification.permission`
2. **Check Browser Subscription**: Queries local service worker for subscription
3. **Check Database Subscription**: Calls `/api/push/check-device` to verify DB entry

### Auto-Subscribe Flow

If `permission === "granted"` but no browser subscription exists:
1. System automatically calls `pushManager.subscribe()`
2. Creates browser subscription
3. Automatically calls `syncSubscription()` to save to database
4. Updates `isSubscribed` state
5. Banner disappears (user is now subscribed)

### Auto-Sync Flow

If browser subscription exists but not in database:
1. System calls `/api/push/check-device` with endpoint
2. Receives `exists: false`
3. Automatically calls `/api/push/subscribe` to save to database
4. Both browser and database are now in sync

### Loop Prevention

- Uses `useRef` flag (`isSyncingRef`) to track sync state
- Prevents multiple simultaneous sync attempts
- Only syncs if subscription doesn't exist in target location
- Errors are non-blocking (won't break user experience)

## Security Considerations

1. **VAPID Private Key**: Never expose the private key in client-side code
2. **HTTPS**: Always use HTTPS in production (required for push notifications)
3. **User Consent**: Always request permission before subscribing (auto-subscribe only works if permission already granted)
4. **Subscription Validation**: The API routes validate that subscriptions belong to the authenticated user
5. **Endpoint Uniqueness**: Each device has unique endpoint - prevents subscription conflicts
6. **User Verification**: `/api/push/check-device` verifies subscription belongs to current user

---

## Summary - What Goes Where?

### Global Installation (Optional, One-Time)
```bash
npm install -g web-push  # Just to generate keys, can uninstall after
```
**Purpose:** Only to run `web-push generate-vapid-keys` command  
**Can you skip this?** Yes! Use `npx web-push generate-vapid-keys` instead

### Project Installation (Required)
```bash
pnpm install  # From project root
```
**Purpose:** Installs `web-push` package in `apps/dashboard/` (already in package.json)  
**When:** Every time you clone the repo or add new packages

### Environment Variables (Required)
**File:** `.env.local` in project root  
**Purpose:** Stores your VAPID keys securely  
**When:** One-time setup, then commit `.env.local` to `.gitignore`

---

## Additional Resources

- [Web Push Protocol](https://datatracker.ietf.org/doc/html/rfc8030)
- [MDN: Push API](https://developer.mozilla.org/en-US/docs/Web/API/Push_API)
- [web-push Library Documentation](https://github.com/web-push-libs/web-push)

