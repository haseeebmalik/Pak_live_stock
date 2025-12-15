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

2. **PushNotificationBanner**: Shows when notifications can be enabled
   - Only appears in standalone mode (after PWA installation)
   - Provides role-specific messaging for buyers/sellers
   - Automatically hides once notifications are enabled

This ensures the correct flow: Install PWA first, then enable notifications.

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

### DELETE /api/push/unsubscribe

Unsubscribe the current user from push notifications.

**Request Body:**
```json
{
  "endpoint": "https://fcm.googleapis.com/..." // Optional: omit to unsubscribe all
}
```

---

## Testing

### Local Development

Push notifications require HTTPS. For local development, you can:
- Use a tool like [ngrok](https://ngrok.com/) to create an HTTPS tunnel
- Use [localhost.run](https://localhost.run/) for a quick tunnel
- Configure your local environment to use HTTPS

### Test Subscription

```typescript
const { subscribe } = usePushNotifications()
await subscribe()
```

### Test Sending (from server)

```typescript
await sendPushNotificationToUser(userId, {
  title: "Test",
  body: "This is a test notification",
})
```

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
- User has blocked notifications in browser settings
- User needs to manually enable notifications in browser settings

### Notifications not appearing
- Check browser console for errors
- Verify service worker is registered and active
- Check that subscription was saved to database
- Verify VAPID keys are correct

---

## Security Considerations

1. **VAPID Private Key**: Never expose the private key in client-side code
2. **HTTPS**: Always use HTTPS in production (required for push notifications)
3. **User Consent**: Always request permission before subscribing
4. **Subscription Validation**: The API routes validate that subscriptions belong to the authenticated user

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

