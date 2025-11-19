# Transport Verification System

A secure, user-friendly system that allows buyers who provide their own vehicle to generate verification codes for drivers. Drivers can use these codes to access order details and contact information without requiring authentication.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [User Flows](#user-flows)
- [Technical Implementation](#technical-implementation)
- [API Endpoints](#api-endpoints)
- [Frontend Components](#frontend-components)
- [Database Schema](#database-schema)
- [Usage Examples](#usage-examples)
- [Security Considerations](#security-considerations)
- [Getting Started](#getting-started)
- [Notes](#notes)
- [Troubleshooting](#troubleshooting)
- [Related Files](#related-files)

## 🎯 Overview

When a buyer places an order and indicates they have their own vehicle (`hasOwnVehicle: true`), they can generate a 6-digit verification code once the order is confirmed. This code:

- **Expires in 10 minutes** after generation
- **Can be verified once** by the driver
- **Can be regenerated** only after expiration and if not verified
- **Provides access** to order details, farm information, and buyer contact

## ✨ Features

- ✅ **Secure Code Generation**: 6-digit random codes with 10-minute validity
- ✅ **One-Time Verification**: Codes can only be verified once
- ✅ **Smart Regeneration**: Codes can only be regenerated if expired and not verified
- ✅ **Public Access**: Drivers don't need to sign in to verify codes
- ✅ **Complete Order Details**: Drivers see all necessary information
- ✅ **Direct Communication**: WhatsApp integration for buyer contact
- ✅ **Location Access**: Direct links to farm and delivery locations on maps
- ✅ **User-Friendly UI**: Clean, intuitive interface with toast notifications
- ✅ **Persistent Storage**: Verified codes stored in localStorage for page reload persistence
- ✅ **Device Fingerprinting**: Unique device identification ensures codes can only be used on the device where verified
- ✅ **Order Delivery Protection**: Once order is delivered, drivers cannot access order details
- ✅ **Buyer Arrived Tracking**: Drivers can mark themselves as arrived at farm (for orders with own vehicle)
- ✅ **Consistent Address Formatting**: Addresses displayed in standardized format (tehsil,district,province) with title case

## 🔄 User Flows

### Buyer Flow

1. **Order Confirmation**
   - Buyer places an order with `hasOwnVehicle: true`
   - Order gets confirmed by seller

2. **Generate Code**
   - Buyer sees "Start Ride" button on order detail page
   - Clicks button and fills in driver details:
     - Driver Name
     - Driver Phone
     - Vehicle Number
   - System generates 6-digit code
   - Toast notification: "Code is valid for 10 minutes"

3. **Share Code**
   - Buyer sees the verification code
   - Can copy the driver verification link
   - Shares link with driver

4. **Code Management**
   - If code expires and not verified, buyer can regenerate
   - If code is verified, status shows "Code Verified"
   - Regeneration only works if code expired and not verified

### Driver Flow

1. **Receive Code**
   - Driver receives verification link from buyer
   - Link format: `/{locale}/transport/verify/{code}`

2. **Verify Code**
   - Driver opens link (auto-verifies if code in URL)
  
   - System verifies code and marks as verified
   - **Code is automatically saved to localStorage** for persistence
   - **Order status automatically updates** to `BUYER_ON_WAY` (if order was `ORDER_CONFIRMED` and `hasOwnVehicle: true`)
   - Activity record is created for `BUYER_ON_WAY` status

3. **Access Order Details**
   - Driver sees complete order information:
     - Order ID
     - Farm information (name, location, owner)
     - Product details (type, sub-type, weight range, quantity)
     - Delivery address (if not own vehicle)
     - Buyer contact information
   - Can open farm location in maps
   - Can open delivery location in maps
   - Can open WhatsApp chat with buyer/seller
   - **Note**: Same `verifyCode` endpoint is used for both initial verification and subsequent access
   - After verification, code works indefinitely (no expiration check)

4. **Mark Arrived at Farm** (Only for orders with own vehicle)
   - Driver sees "Arrived at Farm" button when `hasOwnVehicle: true`
   - Clicking button marks order status as `BUYER_ARRIVED`
   - Button becomes disabled after clicking
   - Button stays disabled after page reload (checks order status from API)
   - Prevents duplicate clicks and status updates

5. **Page Reload Persistence**
   - If driver reloads the page, code is automatically loaded from localStorage
   - Order details are automatically fetched using stored code
   - No need to re-enter code after initial verification
   - Code is cleared from storage if it becomes invalid or expired
   - Buyer arrived status is preserved across reloads

6. **Order Delivered Handling**
   - Once order status becomes `ORDER_DELIVERED`, driver cannot access order details
   - Shows success message: "Congrats! Order is delivered successfully"
   - Shows thank you message: "Thanks for trusting us"
   - localStorage is automatically cleared
   - API returns success response with minimal data: `{ status: "ORDER_DELIVERED", hasOwnVehicle: boolean }`
   - This is **not an error** - it's a valid success case indicating delivery completion

## 🛠 Technical Implementation

### Architecture

```
┌─────────────────┐
│  Buyer Dashboard │
│  (Protected)    │
└────────┬────────┘
         │
         ├─── Create Transport Assignment
         ├─── Generate 6-digit Code
         ├─── Display Code & Link
         └─── Regenerate Code (if expired)
         
┌─────────────────┐
│  Public Page    │
│  (No Auth)      │
└────────┬────────┘
         │
         ├─── Verify Code
         ├─── Get Order Details
         └─── Display Information
```

### Code Generation Logic

- **Format**: 6-digit numeric code (100000-999999)
- **Validity**: 10 minutes from generation
- **Storage**: Stored in `TransportAssignment` table
- **Uniqueness**: Each order has one active code at a time

### Verification Logic

- **Initial Verification**:
  - Code must not be expired (10 minutes from generation)
  - Sets `isCodeVerified: true` and `codeVerifiedAt: timestamp`
  - Stores device fingerprint in database
  - If order status is `ORDER_CONFIRMED` and `hasOwnVehicle: true`, automatically updates to `BUYER_ON_WAY`
  - Creates activity record for `BUYER_ON_WAY` (only once, prevents duplicates)

- **Subsequent Access** (after verification):
  - Device fingerprint must match the one stored during verification
  - Expiration check is skipped (code works indefinitely after verification)
  - Returns order details without re-verification
  - Same endpoint (`verifyCode`) is used for both initial and subsequent access

### Regeneration Logic

- **Conditions**:
  - Code must be expired (`codeExpiresAt < now`)
  - Code must not be verified (`isCodeVerified: false`)
- **Process**: Generates new code, resets verification status

## 📡 API Endpoints

### Protected Endpoints (Buyer)

#### Create Transport Assignment

```typescript
POST /api/trpc/buyer.createTransportAssignment

Input:
{
  orderId: string
  driverName: string
  driverPhone: string
  vehicleNumber: string
}

Response:
{
  driverCode: string
  codeGeneratedAt: string (ISO)
  codeExpiresAt: string (ISO)
}
```

**Validation:**
- Order must belong to buyer
- Order status must be `ORDER_CONFIRMED`
- `hasOwnVehicle` must be `true`

#### Regenerate Transport Code

```typescript
POST /api/trpc/buyer.regenerateTransportCode

Input:
{
  orderId: string
}

Response:
{
  driverCode: string
  codeGeneratedAt: string (ISO)
  codeExpiresAt: string (ISO)
}

Error:
- "Code cannot be regenerated. It must be expired and not verified."
```

### Public Endpoints (Driver)

#### Verify Code

```typescript
POST /api/trpc/transport.verifyCode

Input:
{
  code: string (6 digits)
  deviceFingerprint: string (required) // Unique device identifier
}

Response (when order is NOT delivered):
{
  orderId: string
  status: OrderStatus // Current order status
  hasOwnVehicle: boolean
  farmInfo: {
    name: string
    location: string
    province: string
    district: string
    tehsil: string
    ownerName: string
    ownerPhone: string
    ownerCountryCode: string
  } | null
  buyerPhone: string
  buyerCountryCode: string
  productType: FarmType
  productSubType: string | null
  weightRangeInKgPerUnit: string | null
  quantity: string
  deliveryLocation: string | null
  deliveryProvince: string
  deliveryDistrict: string
  deliveryTehsil: string
}

Response (when order is delivered):
{
  status: "ORDER_DELIVERED"
  hasOwnVehicle: boolean
}

Errors:
- "Invalid code" (HTTP 404 NOT_FOUND)
- "Code has expired" (HTTP 400 BAD_REQUEST)
- "Code has already been verified on a different device" (HTTP 400 BAD_REQUEST)
- "Device fingerprint is required" (HTTP 400 BAD_REQUEST)
```

**Behavior**:
- **Initial Verification**: When code is verified for the first time:
  - Code must not be expired (10 minutes from generation)
  - Device fingerprint is stored in database
  - Code is marked as verified (`isCodeVerified: true`)
  - If order status is `ORDER_CONFIRMED` and `hasOwnVehicle: true`, order status is automatically updated to `BUYER_ON_WAY`
  - Activity record is created for `BUYER_ON_WAY` (only once)
  - Returns full order details

- **Subsequent Access**: When code is already verified:
  - Device fingerprint must match the one stored during verification
  - Expiration check is skipped (code works indefinitely after verification)
  - Returns full order details

- **Order Delivered**: When order status is `ORDER_DELIVERED`:
  - Returns minimal response with only `status` and `hasOwnVehicle`
  - This is a **success response**, not an error
  - Frontend shows success message instead of order details

**Security**: Device fingerprint is stored in database during initial verification. Code can only be used on the same device where it was verified.

#### Mark Buyer Driver Arrived at Farm

```typescript
POST /api/trpc/transport.markBuyerDriverArrivedAtFarm

Input:
{
  code: string (6 digits)
  deviceFingerprint: string (required) // Must match the device where code was verified
}

Response:
{
  success: true
  orderId: string
}

Errors:
- "Invalid code"
- "Code has not been verified yet"
- "Code was verified on a different device"
- "Device fingerprint is required"
- "Cannot mark as arrived. Order status must be one of: [valid statuses]"
```

**Validation**:
- Code must be verified
- Device fingerprint must match
- Order status must be valid (for `hasOwnVehicle: true`: `BUYER_ON_WAY` or `ORDER_CONFIRMED`)
- Prevents duplicate activity creation
- Updates order status to `BUYER_ARRIVED` (for orders with own vehicle)

## 🎨 Frontend Components

### StartRideModal

**Location**: `apps/dashboard/src/app/[locale]/(dashboard)/_components/Client/Orders/components/StartRideModal.tsx`

**Purpose**: Modal form for buyer to enter driver details and generate code

**Props**:
```typescript
{
  open: boolean
  onOpenChange: (open: boolean) => void
  orderId: string
  onSuccess: () => void
}
```

**Features**:
- Driver name input
- Driver phone input
- Vehicle number input
- Form validation
- API integration

### TransportCodeDisplay

**Location**: `apps/dashboard/src/app/[locale]/(dashboard)/_components/Client/Orders/components/TransportCodeDisplay.tsx`

**Purpose**: Display verification code and provide actions

**Props**:
```typescript
{
  orderId: string
  driverCode?: string
  codeGeneratedAt?: string
  codeExpiresAt?: string
  isCodeVerified?: boolean
  onCodeRegenerated?: () => void
}
```

**Features**:
- Code display (large, monospace font)
- Copy driver link button
- Regenerate code button (if not verified)
- Toast notification on code generation
- Status indicator (verified/not verified)

### Transport Verify Page

**Location**: `apps/dashboard/src/app/[locale]/(dashboard)/transport/verify/[code]/page.tsx`

**Purpose**: Public page for driver to verify code and view order details

**Features**:
- Code entry form (auto-verifies if code in URL)
- Order details display
- Farm information card
- Delivery address with map link
- Buyer contact with WhatsApp button
- Farm location map link
- "Arrived at Farm" button (only when `hasOwnVehicle: true`)
- Order delivered success message
- Address formatting (tehsil,district,province with title case)

## 🗄 Database Schema

### TransportAssignment Model

```prisma
model TransportAssignment {
  id                   String   @id @default(cuid())
  orderId              String   @unique
  driverName           String?
  driverPhone          String?
  vehicleNumber        String?
  driverCode           String?  // 6-digit verification code
  codeGeneratedAt      DateTime?
  codeExpiresAt        DateTime?  // 10 minutes after generation
  isCodeVerified       Boolean  @default(false)
  codeVerifiedAt       DateTime?
  deviceFingerprint    String?  // Unique device fingerprint - ensures code can only be used on the device where it was verified
  
  createdAt            DateTime @default(now())
  updatedAt            DateTime @updatedAt

  order                Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  
  @@index([deviceFingerprint])
}
```

### Key Fields

- **driverCode**: 6-digit numeric code (100000-999999)
- **codeGeneratedAt**: Timestamp when code was created
- **codeExpiresAt**: Timestamp when code expires (10 minutes later)
- **isCodeVerified**: Boolean flag indicating if code was verified
- **codeVerifiedAt**: Timestamp when code was verified

## 💡 Usage Examples

### Buyer: Generate Code

```typescript
// In buyer order detail page
const createTransport = api.buyer.createTransportAssignment.useMutation({
  onSuccess: (data) => {
    // Code generated: data.driverCode
    // Valid until: data.codeExpiresAt
  }
})

createTransport.mutate({
  orderId: "order_123",
  driverName: "John Doe",
  driverPhone: "03001234567",
  vehicleNumber: "ABC-123"
})
```

### Buyer: Regenerate Code

```typescript
const regenerate = api.buyer.regenerateTransportCode.useMutation({
  onSuccess: (data) => {
    // New code: data.driverCode
  },
  onError: (error) => {
    // Error if code not expired or already verified
    console.error(error.message)
  }
})

regenerate.mutate({ orderId: "order_123" })
```

### Driver: Verify Code

```typescript
// On public verification page
import { getOrCreateDeviceFingerprint } from "@/lib/deviceFingerprint"

// Generate device fingerprint
const deviceFingerprint = await getOrCreateDeviceFingerprint()

const verify = api.transport.verifyCode.useMutation({
  onSuccess: (data) => {
    // Access order details
    // Device fingerprint is now stored in database
    console.log(data.orderId)
    console.log(data.farmInfo)
    console.log(data.buyerPhone)
  },
  onError: (error) => {
    // Invalid, expired, or already verified
    console.error(error.message)
  }
})

verify.mutate({ 
  code: "123456",
  deviceFingerprint 
})
```

### Driver: Access Order Details (After Verification)

```typescript
// After initial verification, use the same verifyCode endpoint
// It handles both initial verification and subsequent access
import { getOrCreateDeviceFingerprint } from "@/lib/deviceFingerprint"

// Get device fingerprint (same one used during verification)
const deviceFingerprint = await getOrCreateDeviceFingerprint()

// Use verifyCode mutation - it works for both initial and subsequent access
const verify = api.transport.verifyCode.useMutation({
  onSuccess: (data) => {
    // Check if order is delivered
    if (data.status === "ORDER_DELIVERED") {
      // Show success message
      return
    }
    // Access order details
    console.log(data.orderId)
    console.log(data.farmInfo)
    console.log(data.buyerPhone)
  },
  onError: (error) => {
    // Invalid, expired, or device mismatch
    console.error(error.message)
  }
})

verify.mutate({ 
  code: "123456",
  deviceFingerprint // Must match the device where code was verified
})

// Note: verifyCode works indefinitely after initial verification
// No need for a separate endpoint to get order details
```

## 🔒 Security Considerations

1. **Code Uniqueness**: Each order has one active code at a time
2. **Expiration**: Codes expire after 10 minutes (for initial verification)
3. **One-Time Use**: Codes can only be verified once
4. **Device Fingerprinting**: Codes are locked to the device where they were verified
   - Unique device fingerprint generated using browser/device characteristics
   - Prevents code sharing between devices
   - Prevents manual localStorage manipulation
   - Each device gets a unique fingerprint that cannot be easily spoofed
5. **Validation**: All operations validate order ownership and status
6. **Public Access**: Verification page is public but requires valid code + matching device
7. **No Sensitive Data**: Only necessary information is exposed to drivers
8. **Order Delivery Protection**: Once order is `ORDER_DELIVERED`, API returns minimal response (not an error)
9. **Status Persistence**: Buyer arrived status persists across page reloads (checked from API)
10. **Automatic Status Updates**: On first verification, order status automatically updates to `BUYER_ON_WAY` (if applicable)
11. **Single Endpoint**: `verifyCode` handles both initial verification and subsequent access (no separate `getOrderByCode` endpoint)

## 🚀 Getting Started

### Prerequisites

- Order must be in `ORDER_CONFIRMED` status
- Order must have `hasOwnVehicle: true`
- Buyer must be authenticated

### Step-by-Step

1. **Buyer generates code**:
   - Navigate to order detail page
   - Click "Start Ride" button
   - Fill in driver details
   - Submit form

2. **Share code with driver**:
   - Copy the driver verification link
   - Send to driver via WhatsApp, SMS, etc.

3. **Driver verifies code**:
   - Open verification link
   - Code auto-verifies 
   - View order details

4. **Driver accesses information**:
   - View farm location
   - View delivery address
   - Contact buyer via WhatsApp
   - Navigate using map links

5. **Driver marks as arrived** (if `hasOwnVehicle: true`):
   - Click "Arrived at Farm" button
   - Order status updates to `BUYER_ARRIVED`
   - Button becomes disabled
   - Status persists after page reload

6. **Order delivered**:
   - When order status becomes `ORDER_DELIVERED`
   - Driver sees success message
   - Cannot access order details anymore
   - localStorage is cleared automatically

## 📝 Notes

- Codes are **not** case-sensitive
- Codes must be exactly **6 digits**
- Regeneration is only possible if code is **expired and not verified**
- Once verified, code cannot be regenerated
- All timestamps are in **UTC** and converted to local time on frontend
- **Code Expiration Behavior**:
  - Code expires **10 minutes after generation** (for initial verification only)
  - **Once verified, code works indefinitely** - driver can access order details even hours later
  - This allows drivers to verify code before leaving, then access details when they reach destination
  - Expiration check is **skipped** after verification - only device fingerprint is validated

- **Order Status Updates on Verification**:
  - When code is verified for the first time, if order status is `ORDER_CONFIRMED` and `hasOwnVehicle: true`:
    - Order status automatically updates to `BUYER_ON_WAY`
    - Activity record is created for `BUYER_ON_WAY` status
    - This happens atomically in a transaction to prevent duplicates
- **localStorage**: Verified codes are stored in browser localStorage with key `transport_verification_code`
  - Code persists across page reloads
  - Automatically cleared if code becomes invalid
  - Only accessible on the same device/browser (local storage)
  - Works even after code expiration (as long as it was verified before expiration)
- **Device Fingerprinting**:
  - Unique fingerprint generated using browser/device characteristics
  - Stored in database when code is verified
  - Must match for all subsequent access attempts
  - Prevents code sharing between devices
  - Prevents manual localStorage manipulation
  - Fingerprint stored in localStorage with key `device_fingerprint` for consistency
- **Order Delivered Status**:
  - Once order status becomes `ORDER_DELIVERED`, API returns minimal response
  - `verifyCode` endpoint checks order status first
  - Returns success response with `{ status: "ORDER_DELIVERED", hasOwnVehicle: boolean }` (not an error)
  - Frontend shows success message instead of order details
  - localStorage is automatically cleared
  - This prevents drivers from accessing order information after delivery is complete
- **Buyer Arrived at Farm**:
  - Feature only available for orders where `hasOwnVehicle: true`
  - Button appears on transport verification page
  - Clicking button updates order status to `BUYER_ARRIVED`
  - Creates activity record with type `BUYER_ARRIVED`
  - Button becomes disabled after clicking
  - Button stays disabled after page reload (checks `orderData.status === "BUYER_ARRIVED"`)
  - Prevents duplicate status updates (checks for existing activity)
  - Valid order statuses: `BUYER_ON_WAY` or `ORDER_CONFIRMED` (for orders with own vehicle)
- **Address Formatting**:
  - All addresses displayed in format: `tehsil,district,province`
  - Each word uses title case: First letter uppercase, rest lowercase
  - Example: "Jand,Attock,Punjab" (not "JAND,ATTOCK,PUNJAB" or "jand,attock,punjab")
  - Applied to both farm location and delivery address
  - Formatting function: `formatAddress(tehsil, district, province)`

## 🐛 Troubleshooting

### Code not generating
- Check order status is `ORDER_CONFIRMED`
- Verify `hasOwnVehicle` is `true`
- Ensure buyer owns the order

### Cannot regenerate code
- Code must be expired (10 minutes passed)
- Code must not be verified
- Check error message for specific reason

### Code verification fails
- Verify code is exactly 6 digits
- Check if code has expired (only for initial verification)
- Ensure code hasn't been verified on a different device
- Check if device fingerprint matches the one stored during verification
- Check if order is already delivered (shows success message instead of error)

### Order delivered message appears
- Order has been successfully delivered
- This is expected behavior - driver cannot access details after delivery
- API returns success response (not an error) with minimal data
- localStorage is automatically cleared
- No action needed

### "Arrived at Farm" button not working
- Verify order has `hasOwnVehicle: true`
- Check if button is already disabled (order may already be marked as arrived)
- Ensure order status is valid (`BUYER_ON_WAY` or `ORDER_CONFIRMED`)
- Check browser console for error messages

## 📚 Related Files

- **Repository**: `packages/api/src/routers/buyer/repository/buyer.repository.ts`
  - `createTransportAssignment()` - Creates transport assignment and generates code
  - `regenerateTransportCode()` - Regenerates code if expired and not verified
  - `markBuyerArrivedAtFarmForBuyer()` - Marks buyer arrival when transporting themselves (no code)
- **Transport Repository**: `packages/api/src/routers/transport/repository/transport.repository.ts`
  - `verifyTransportCode()` - Verifies code and returns order details (handles both initial and subsequent access)
  - `markBuyerDriverArrivedAtFarm()` - Marks buyer's driver as arrived after verification
  - `markSellerDriverArrivedAtBuyer()` - Marks seller's driver as arrived at buyer location
  - `markOrderDeliveredBySellerDriver()` - Marks order as delivered by seller's driver
- **Transport Service**: `packages/api/src/routers/transport/service/transport.service.ts`
  - Thin service layer to keep router consistent with other modules and to add cross-cutting logic later
- **Service**: `packages/api/src/routers/buyer/service/buyer.service.ts`
- **Router**: `packages/api/src/routers/buyer/buyer.router.ts`
- **Transport Router**: `packages/api/src/routers/transport/transport.router.ts`
  - `verifyCode` - Public endpoint for code verification (handles both initial and subsequent access)
  - `markBuyerDriverArrivedAtFarm` - Public endpoint to mark buyer's driver as arrived
- **Schema**: `packages/db/prisma/schema.prisma` (TransportAssignment model)
- **Frontend Page**: `apps/dashboard/src/app/[locale]/(dashboard)/transport/verify/[code]/page.tsx`

---

**Last Updated**: 2024  
**Version**: 1.1.0

**Changelog**:
- Added ORDER_DELIVERED status handling documentation
- Added Buyer Arrived at Farm feature documentation
- Added Address Formatting rules documentation
- Updated API endpoints with status field and ORDER_DELIVERED handling
- Added troubleshooting sections for new features
- Removed getOrderByCode endpoint documentation (doesn't exist - verifyCode handles both initial and subsequent access)
- Clarified that verifyCode works indefinitely after initial verification
- Added documentation about automatic order status update to BUYER_ON_WAY on first verification
- Fixed ORDER_DELIVERED response documentation (success response, not error)

