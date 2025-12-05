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

When a buyer places an order and indicates they have their own vehicle (`hasOwnVehicle: true`), they have two options:

1. **Buyer Transporting Themselves** (Currently Active):
   - Buyer creates transport assignment with their own details
   - No verification code is generated
   - Buyer clicks "Start Ride" to update order status to `BUYER_ON_WAY`
   - Direct status updates without code verification

2. **Third-Party Driver** (Currently Disabled):
   - Buyer can generate a 6-digit verification code for a third-party driver
   - Code expires in 10 minutes after generation
   - Code can be verified once by the driver
   - Code can be regenerated only after expiration and if not verified
   - Provides access to order details, farm information, and buyer contact

**Note**: The third-party driver flow is currently commented out. Only the buyer transporting themselves flow is active.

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

#### Buyer Transporting Themselves (Currently Active)

1. **Order Confirmation**
   - Buyer places an order with `hasOwnVehicle: true`
   - Order gets confirmed by seller

2. **Start Ride**
   - Buyer sees "Start Ride" button on order detail page
   - Clicks button and enters vehicle number
   - Buyer's name and phone are automatically used from profile
   - System creates transport assignment and updates order status to `BUYER_ON_WAY` in a single atomic transaction
   - No verification code is generated (only for buyer transporting themselves)
   - Toast notification: "Ride started. Transport assignment created and ride started successfully."

3. **Status Updates**
   - Order status changes from `ORDER_CONFIRMED` to `BUYER_ON_WAY`
   - Activity record is created for `BUYER_ON_WAY` status
   - Buyer can mark themselves as arrived at farm later

#### Third-Party Driver Flow (Currently Disabled)

1. **Order Confirmation**
   - Buyer places an order with `hasOwnVehicle: true`
   - Order gets confirmed by seller

2. **Generate Code**
   - Buyer sees "Start Ride" button on order detail page
   - Clicks button and fills in third-party driver details:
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
         ├─── Create Transport Assignment And Start Ride (Atomic)
         │    └─── Store driver info + Update status to BUYER_ON_WAY
         │    └─── No code generated (buyer transporting themselves)
         │
         └─── [DISABLED] Third-Party Driver Flow
              ├─── Create Transport Assignment (Third-Party)
              │    └─── Generate 6-digit Code
              ├─── Display Code & Link
              └─── Regenerate Code (if expired)
         
┌─────────────────┐
│  Public Page    │
│  (No Auth)      │
└────────┬────────┘
         │
         ├─── Verify Code (Third-Party Only)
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

#### Create Transport Assignment And Start Ride

```typescript
POST /api/trpc/buyer.createTransportAssignmentAndStartRide

Input:
{
  orderId: string
  driverName: string
  driverPhone: string
  vehicleNumber: string
}

Response:
{
  success: true
  orderId: string
}
```

**Validation:**
- Order must belong to buyer
- Order status must be `ORDER_CONFIRMED`
- `hasOwnVehicle` must be `true`
- Buyer profile must have name and phone set

**Behavior:**
- **Buyer Transporting Themselves** (Current Implementation):
  - Creates or updates transport assignment with driver information (name, phone, vehicle number)
  - **Does NOT generate verification code** (all code-related fields are set to `null`)
  - Updates order status from `ORDER_CONFIRMED` to `BUYER_ON_WAY` atomically
  - Creates activity record for `BUYER_ON_WAY` status (prevents duplicates)
  - All operations happen in a single database transaction (atomicity)
  - If transport assignment already exists, it updates the existing one
  - If `BUYER_ON_WAY` activity already exists, returns success without creating duplicate
  
- **Third-Party Driver** (Currently Disabled):
  - Would require separate endpoints for code generation
  - Currently not implemented for buyer side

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

**Note**: This endpoint is for third-party driver flow (currently disabled).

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
- **Buyer Transporting Themselves** (Currently Active):
  - Displays buyer's name and phone (read-only, from profile)
  - Vehicle number input (required)
  - Calls single atomic endpoint `createTransportAssignmentAndStartRide`
  - No code generation or display
  - Validates that buyer profile has name and phone before submission
  
- **Third-Party Driver** (Currently Disabled):
  - Driver name input
  - Driver phone input
  - Vehicle number input
  - Form validation
  - Code generation and display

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

### Buyer: Start Ride (Buyer Transporting Themselves)

```typescript
// In buyer order detail page
const createTransportAssignmentAndStartRide =
  api.buyer.createTransportAssignmentAndStartRide.useMutation({
    onSuccess: () => {
      // Transport assignment created and order status updated to BUYER_ON_WAY
      // Both operations completed atomically in a single transaction
      // Ride started successfully
    },
    onError: (error) => {
      // Handle error (e.g., order not found, invalid status, etc.)
      console.error(error.message)
    }
  })

// Single atomic operation: creates transport assignment and starts ride
createTransportAssignmentAndStartRide.mutate({
  orderId: "order_123",
  driverName: user.name,  // Buyer's name from profile
  driverPhone: user.phone,  // Buyer's phone from profile
  vehicleNumber: "ABC-123"
})
```

**Note**: 
- No verification code is generated for buyer transporting themselves
- All code-related fields in transport assignment are set to `null`
- Both transport assignment creation and order status update happen atomically in a single database transaction
- This ensures data consistency - either both operations succeed or both fail

### Buyer: Generate Code (Third-Party Driver - Currently Disabled)

**Note**: This flow is currently disabled for buyer side. The endpoints mentioned below do not exist in the current implementation. This section is for reference only if the feature is re-enabled in the future.

```typescript
// In buyer order detail page
// NOTE: This endpoint does not exist for buyer side (currently disabled)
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

**Note**: This endpoint does not exist for buyer side (third-party driver flow is disabled).

```typescript
// NOTE: This endpoint does not exist for buyer side (currently disabled)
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

1. **Atomic Transactions**: Transport assignment creation and order status update happen atomically in a single database transaction
   - Ensures data consistency - either both operations succeed or both fail
   - Prevents inconsistent state where transport assignment exists but order status is not updated (or vice versa)
   - Uses database transaction with timeout and maxWait settings for reliability
2. **Code Uniqueness**: Each order has one active code at a time (for third-party drivers, currently disabled)
3. **Expiration**: Codes expire after 10 minutes (for initial verification, third-party drivers only)
4. **One-Time Use**: Codes can only be verified once (third-party drivers only)
5. **Device Fingerprinting**: Codes are locked to the device where they were verified (third-party drivers only)
   - Unique device fingerprint generated using browser/device characteristics
   - Prevents code sharing between devices
   - Prevents manual localStorage manipulation
   - Each device gets a unique fingerprint that cannot be easily spoofed
6. **Validation**: All operations validate order ownership and status
7. **Public Access**: Verification page is public but requires valid code + matching device (third-party drivers only)
8. **No Sensitive Data**: Only necessary information is exposed to drivers
9. **Order Delivery Protection**: Once order is `ORDER_DELIVERED`, API returns minimal response (not an error)
10. **Status Persistence**: Buyer arrived status persists across page reloads (checked from API)
11. **Automatic Status Updates**: On first verification, order status automatically updates to `BUYER_ON_WAY` (if applicable, third-party drivers only)
12. **Single Endpoint**: `verifyCode` handles both initial verification and subsequent access (no separate `getOrderByCode` endpoint, third-party drivers only)
13. **Duplicate Prevention**: System checks for existing activities before creating new ones to prevent duplicates

## 🚀 Getting Started

### Prerequisites

- Order must be in `ORDER_CONFIRMED` status
- Order must have `hasOwnVehicle: true`
- Buyer must be authenticated

### Step-by-Step

#### Buyer Transporting Themselves (Currently Active)

1. **Buyer starts ride**:
   - Navigate to order detail page
   - Click "Start Ride" button
   - Enter vehicle number (name and phone auto-filled from profile)
   - Submit form
   - System creates transport assignment and updates order status to `BUYER_ON_WAY` in a single atomic transaction
   - No verification code is generated (only for buyer transporting themselves)

2. **Buyer marks as arrived**:
   - Click "Arrived at Farm" button (when order status is `BUYER_ON_WAY`)
   - Order status updates to `BUYER_ARRIVED`
   - Button becomes disabled
   - Status persists after page reload

#### Third-Party Driver Flow (Currently Disabled)

1. **Buyer generates code**:
   - Navigate to order detail page
   - Click "Start Ride" button
   - Select "Third-party driver" option
   - Fill in driver details
   - Submit form
   - System generates 6-digit code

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
- **Buyer Transporting Themselves**:
  - No verification code is generated when buyer transports themselves
  - Transport assignment stores driver info (name, phone, vehicle number) for record-keeping
  - All code-related fields (`driverCode`, `codeGeneratedAt`, `codeExpiresAt`, `isCodeVerified`, `codeVerifiedAt`, `deviceFingerprint`) are set to `null`
  - Single atomic endpoint `createTransportAssignmentAndStartRide` handles both transport assignment creation and order status update
  - Both operations happen in a single database transaction ensuring atomicity
  - Order status changes from `ORDER_CONFIRMED` to `BUYER_ON_WAY` when ride starts
  - Prevents duplicate activity creation (checks for existing `BUYER_ON_WAY` activity)
  - If transport assignment already exists, it updates the existing one
  - Third-party driver flow is currently commented out but can be re-enabled later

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

### "Start Ride" not working (Buyer Transporting Themselves)
- Verify order status is `ORDER_CONFIRMED`
- Check that `hasOwnVehicle` is `true`
- Ensure buyer owns the order
- Verify buyer's profile has name and phone set (required for submission)
- Check that vehicle number is provided
- Check browser console for error messages
- Note: Transport assignment creation and order status update happen atomically - if one fails, both fail

### No verification code generated
- **Expected behavior** when buyer is transporting themselves
- No code is generated for buyer transporting themselves
- Code generation is only for third-party drivers (currently disabled)
- Transport assignment still stores driver information for record-keeping

## 📚 Related Files

- **Repository**: `packages/api/src/routers/buyer/repository/buyer.repository.ts`
  - `createTransportAssignmentAndStartRide()` - Creates transport assignment and updates order status to `BUYER_ON_WAY` atomically (stores driver info, no code for buyer transporting themselves)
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
  - `createTransportAssignmentAndStartRide` - Creates transport assignment and starts ride atomically (buyer transporting themselves, no code)
  - `markBuyerArrivedAtFarm` - Marks buyer as arrived at farm (buyer transporting themselves)
- **Transport Router**: `packages/api/src/routers/transport/transport.router.ts`
  - `verifyCode` - Public endpoint for code verification (handles both initial and subsequent access)
  - `markBuyerDriverArrivedAtFarm` - Public endpoint to mark buyer's driver as arrived
- **Schema**: `packages/db/prisma/schema.prisma` (TransportAssignment model)
- **Frontend Components**:
  - `StartRideModal` - Modal for buyer to start ride (buyer transporting themselves, third-party disabled)
  - `TransportCodeDisplay` - Displays verification code (for third-party drivers, currently not used)
  - `apps/dashboard/src/app/[locale]/(dashboard)/transport/verify/[code]/page.tsx` - Public verification page (for third-party drivers)

---

**Last Updated**: 2024  
**Version**: 1.3.0

**Changelog**:
- **v1.3.0** (Current):
  - Updated to reflect single atomic endpoint `createTransportAssignmentAndStartRide`
  - Removed separate `createTransportAssignment` and `startRide` endpoints (replaced by combined endpoint)
  - Updated user flow to reflect single-step atomic operation
  - Updated API documentation to show atomic transaction behavior
  - Updated usage examples to use combined endpoint
  - Updated architecture diagram to reflect atomic operation
  - Clarified that both operations happen in a single database transaction
  
- **v1.2.0**:
  - Updated buyer flow documentation: Buyer transporting themselves no longer generates verification code
  - Documented that third-party driver flow is currently disabled/commented out
  - Updated StartRideModal documentation to reflect simplified UI (only buyer driver option)
  - Added notes about buyer transporting themselves flow vs third-party driver flow
  
- **v1.1.0**:
  - Added ORDER_DELIVERED status handling documentation
  - Added Buyer Arrived at Farm feature documentation
  - Added Address Formatting rules documentation
  - Updated API endpoints with status field and ORDER_DELIVERED handling
  - Added troubleshooting sections for new features
  - Removed getOrderByCode endpoint documentation (doesn't exist - verifyCode handles both initial and subsequent access)
  - Clarified that verifyCode works indefinitely after initial verification
  - Added documentation about automatic order status update to BUYER_ON_WAY on first verification
  - Fixed ORDER_DELIVERED response documentation (success response, not error)

