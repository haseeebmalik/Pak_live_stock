# B2B Farm Products Marketplace Implementation Plan

## Project Overview

This document outlines the implementation plan for transforming the existing application into a B2B marketplace connecting farm owners (sellers) with large consumers (buyers) for livestock and agricultural products in Pakistan.

## Core Business Model

### Marketplace Type
- **B2B Marketplace** for farm products
- **Direct supplier-client negotiation system** (Pool system to be added later when audience grows)
- **Commission-based revenue model**
- **Transparent tracking and delivery system**
- **Roles**: Supplier, Client (Transport handled via order-specific details)

### Product Categories
1. **Chicken Farms** (Broiler, Desi, Layer)
2. **Egg Farms** (All types)
3. **Milk Farms** (Future expansion)

## System Architecture

### 1. User Roles & Registration

Note on terminology alignment with implementation:
- Throughout this document, "Client" maps to the end-buyer role in the codebase (enum `CLIENT`).
- "Supplier" maps to the selling farm-owner role in the codebase (enum `SUPPLIER`).
- The Admin role remains `ADMIN`.

#### User Role System
The platform supports three main user roles with conversion capabilities:

**Core Roles:**
- **Supplier** - Farm owners who sell products
- **Client** - Large consumers who purchase products  
- **Admin** - Platform administrators (non-convertible)

**Role Conversion System:**
- Users can convert between Supplier and Client roles
- All role changes are tracked with timestamps and reasons
- At a time user can have only single role and we keep record with each role so that when user switch in between we can get his records regarding to his role and his previous record cant get disappear
- Admin role remains fixed and cannot be converted

#### Farm Owners (Suppliers)
- **Registration Requirements:**
  - Farm capacity verification (Total capacity vs Current selling capacity)
  - Farm type and location details
  - Business license verification
  - Bank account details
  - Daily capacity update capability

#### Clients (Large Consumers)
- **Registration Requirements:**
  - Business verification
  - Minimum order requirements
  - Location and delivery preferences
  - Payment method setup

#### Transport Handling (MVP)
- No transporter verification/registration in MVP
- Buyer arranges transport (or seller provides vehicle)
- We only collect order-specific transport details for tracking

### 2. Farm Capacity Management System

#### Farm Registration & Capacity Tracking
**Farm Registration Process:**
1. **Total Farm Capacity** - Maximum production capacity of the farm
2. **Current Selling Capacity** - Available products ready for sale today
3. **Daily Updates** - Farmers can update current selling capacity daily

**Capacity Types by Farm:**
- **Chicken Farms**: Total hens capacity vs Ready hens with weight
- **Egg Farms**: Total production capacity vs Daily egg production
- **Milk Farms**: Total cow capacity vs Daily milk production

#### Environment Variables for System Control
```env
# ===========================================
# CORE BUSINESS CONFIGURATION
# ===========================================

# Farm Registration Minimums (Total Capacity)
MIN_CHICKEN_FARM_CAPACITY=2000    # hens
MIN_EGG_FARM_CAPACITY=1000        # dozen daily capacity
MIN_MILK_FARM_CAPACITY=50         # liters daily capacity

# Order Minimums (Below this cannot place order)
MIN_CHICKEN_ORDER_WEIGHT=500      # kg
MIN_EGG_ORDER_UNITS=100           # dozen
MIN_MILK_ORDER_LITERS=50          # liters

# Commission & Basic Settings
COMMISSION_PERCENTAGE=5
BUYER_LAST_MILE_FUEL_KM=10        # Last 10km fuel responsibility (constant)

# ===========================================
# ROLE MANAGEMENT SYSTEM
# ===========================================

# Role Conversion Settings
ROLE_CONVERSION_ENABLED=true
MULTIPLE_ROLES_ENABLED=true
ROLE_CHANGE_TRACKING_ENABLED=true

# ===========================================
# ORDER & NEGOTIATION SYSTEM
# ===========================================

# Order Management
DIRECT_ORDER_ENABLED=true
POOL_SYSTEM_ENABLED=false          # Disabled initially, enable when audience grows
STREAMLINED_NEGOTIATION_ENABLED=true
COUNTER_OFFER_ENABLED=true

# Streamlined Negotiation Settings
BID_EXPIRY_HOURS=1                 # Each bid expires after 1 hour
MAX_BIDS_PER_SELLER_PER_ORDER=3    # Max 3 bids per seller per order
ORDER_EXPIRY_DAYS=7                # Orders expire after 7 days if no bids
AUTO_LOCATION_TO_MAPS_URL=true     # Convert live location to Google Maps URL
STORE_MARKET_RATE_REFERENCE=true   # Store current market rate with each order

# ===========================================
# TRANSPORT & LOGISTICS
# ===========================================

# Vehicle Capacity (Standard vehicle capacity for calculations)
VEHICLE_CHICKEN_CAPACITY_KG=3000     # kg
VEHICLE_EGG_CAPACITY_DOZEN=1000      # dozen  
VEHICLE_MILK_CAPACITY_LITERS=200     # liters

# Transport Options
SELLER_TRANSPORT_ENABLED=true
BUYER_TRANSPORT_ENABLED=true
TRANSPORTER_SYSTEM_ENABLED=false

# Fuel Responsibility
FARMER_FUEL_BASE_PERCENTAGE=70       # 70% = Farmer pays fuel, below 70% = Buyer pays difference

# ===========================================
# TRACKING & NOTIFICATIONS
# ===========================================

# Live Tracking
LIVE_TRACKING_ENABLED=true
LOCATION_UPDATE_INTERVAL_HOURS=2
DRIVER_LOCATION_SHARING_ENABLED=true

# Notification Settings
ORDER_NOTIFICATION_ENABLED=true
CAPACITY_UPDATE_NOTIFICATION_ENABLED=true
NEGOTIATION_NOTIFICATION_ENABLED=true

# ===========================================
# DYNAMIC PRICING & CALCULATIONS
# ===========================================

# Fuel Cost Calculation
BASE_FUEL_COST_PER_KM=50
FUEL_COST_DISTANCE_MULTIPLIER=1.2
FUEL_COST_QUANTITY_MULTIPLIER=1.1

# Fare Calculation
BASE_FARE_MULTIPLIER=1.0
DEMAND_SURGE_MULTIPLIER=1.5
QUANTITY_DISCOUNT_MULTIPLIER=0.9
DISTANCE_PREMIUM_MULTIPLIER=1.3
```

### Streamlined Order & Negotiation Business Logic

#### 1. Order Creation Flow (Simplified)
```typescript
interface OrderCreation {
  // Client places order with comprehensive requirements
  createOrder(orderData: OrderData): Order;
  
  // System validates minimum order requirements
  validateOrderRequirements(order: Order): ValidationResult;
  
  // Get current market rate for reference
  getCurrentMarketRate(productType: string, location: string): MarketRate;
  
  // Auto-expire orders after set time if no offers received
  scheduleOrderExpiration(orderId: string): void;
}

interface OrderData {
  productType: 'CHICKEN' | 'EGG' | 'MILK';
  quantity: number;
  unit: 'kg' | 'dozen' | 'liters';
  deliveryAddress: {
    coordinates: { lat: number, lng: number };
    googleMapsUrl: string; // Auto-generated from live location
    fullAddress: string;
  };
  deliveryDate: DateTime;
  hasOwnVehicle: boolean; // Checkbox for transport preference
  specialRequirements?: string;
  marketRateReference: number; // Current market rate stored for reference
}
```

#### 2. Simplified Supplier Bidding System
```typescript
interface SupplierBidding {
  // Suppliers view available orders and place bids (max 3 per order)
  placeBid(orderId: string, bidData: BidData): Bid;
  
  // Check remaining bid attempts for supplier on specific order
  getRemainingBids(supplierId: string, orderId: string): number;
  
  // Auto-expire bids after 1 hour
  scheduleBidExpiration(bidId: string): void;
}

interface BidData {
  farmId: string;
  pricePerUnit: number; // Supplier's proposed price
  totalAmount: number; // Auto-calculated
  deliveryDate: DateTime; // Supplier's proposed delivery date
  offersTransport: boolean; // Whether supplier provides vehicle
  fuelContributionRequest: number; // Percentage client should contribute (0-100)
  // NO TEXT FIELDS - Pure data-driven bidding only
}
```

#### 3. Three-Phase Negotiation System
```typescript
interface StreamlinedNegotiation {
  // Client responds to each bid with one of three actions
  respondToBid(bidId: string, response: BidResponse): BidResponse;
  
  // Supplier can accept buyer's counter offer
  acceptCounterOffer(bidResponseId: string): BidResponse;
  
  // System tracks all bid responses and negotiations
  trackBidHistory(orderId: string): BidHistory[];
  
  // Auto-accept best bid if criteria met
  autoAcceptBid(bidId: string): void;
}

interface BidResponse {
  action: 'ACCEPT' | 'REJECT' | 'COUNTER';
  
  // Only required if action is 'COUNTER'
  counterOffer?: {
    proposedPricePerUnit: number;
    proposedDeliveryDate: DateTime;
    proposedTransportOffer: boolean;  // Counter-offer on transport arrangement
    proposedFuelContribution: number;
  };
  
  // NO TEXT FIELDS - Pure data-driven negotiation only
}

interface BidHistory {
  bidId: string;
  bidResponseId: string;
  farmName: string;
  originalBid: BidData;
  clientResponse: BidResponse;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COUNTERED' | 'COUNTER_ACCEPTED' | 'EXPIRED';
  expiresAt: DateTime;
  createdAt: DateTime;
  counterOfferAccepted: boolean; // Whether seller accepted this specific counter offer
}
```

#### 4. Transport & Fuel Management
```typescript
interface TransportManagement {
  // Calculate fuel responsibility based on order size
  calculateFuelResponsibility(order: Order, transportOption: TransportOption): FuelResponsibility;
  
  // Handle transporter assignment
  assignTransporter(orderId: string, transporterId: string): TransportAssignment;
  
  // Track delivery progress
  updateDeliveryStatus(orderId: string, status: DeliveryStatus, location?: Location): void;
}

interface FuelResponsibility {
  sellerFuelPercentage: number;
  buyerFuelPercentage: number;
  lastMileFuel: 'SELLER' | 'BUYER';
  totalFuelCost: number;
}
```

#### 5. Simplified WhatsApp Live Tracking System
```typescript
interface WhatsAppTracking {
  // Generate WhatsApp live location sharing link for driver
  generateWhatsAppLocationLink(clientPhone: string, driverName: string): string;
  
  // Generate Google Maps link for driver to see drop-off point
  generateDropOffMapLink(deliveryLocation: Location): string;
  
  // Simple manual status updates
  updateOrderStatus(orderId: string, status: OrderStatus): void;
}

interface TrackingLinks {
  whatsappLocationLink: string; // Opens WhatsApp to share live location
  dropOffMapLink: string;       // Opens Google Maps to delivery location
}
```

### System Flow Summary

#### Streamlined Order Flow:
```
1. Client creates order with:
   - Product type, quantity, delivery date
   - Live location (auto-converted to Google Maps URL)
   - Transport preference (own vehicle checkbox)
   - System stores current market rate for reference

2. System validates order and notifies available sellers

3. Suppliers place bids (max 3 per order, 1-hour expiry each):
   - Price per unit, delivery date
   - Transport offer (yes/no)
   - Fuel contribution request (0-100%)
   - Optional notes

4. Client reviews each bid and responds with one of three actions:
   - ACCEPT: Bid is accepted, order confirmed
   - REJECT: Bid rejected with optional reason
   - COUNTER: Buyer proposes different terms (price, date, fuel)

5. For COUNTER responses:
   - Supplier can accept the counter-offer (sets counterOfferAccepted = true)
   - Supplier can reject the counter-offer and the bid closes
   - Supplier can make a new bid (if attempts remaining)
   - When supplier accepts counter-offer, order status becomes CONFIRMED

6. Once any bid is ACCEPTED:
   - Order status: CONFIRMED
   - Transport details finalized
   - Preparation begins

7. Simplified delivery tracking with WhatsApp integration:
   - Driver gets WhatsApp link to share live location with client
   - Driver gets Google Maps link to client's location
   - Manual status updates: DISPATCHED → DELIVERED
```

#### Counter Offer Acceptance Flow:
```
1. Buyer places order with requirements
2. Supplier submits bid with their terms
3. Buyer responds with COUNTER action, proposing different terms:
   - Different price per unit
   - Different delivery date
   - Different transport arrangement
   - Different fuel contribution percentage
4. Supplier receives counter offer and can:
   - ACCEPT: Sets counterOfferAccepted = true on the specific BidResponse, order becomes CONFIRMED
   - REJECT: Counter offer rejected, bid remains COUNTERED status
   - SUBMIT NEW BID: If bid attempts remaining, can submit new bid
5. When counter offer is accepted:
   - BidResponse.counterOfferAccepted becomes true
   - Bid status becomes ACCEPTED
   - Order status becomes CONFIRMED
   - Final terms are the counter offer terms (not original bid)
   - Order proceeds to preparation and delivery phase
```

#### Key Benefits:
1. **Pure Data Negotiation**: No text fields, only numerical values and dates
2. **Fast Decision Making**: 3-phase response system (Accept/Reject/Counter)
3. **Bidirectional Negotiation**: Both buyers and suppliers can accept counter offers
4. **Simple WhatsApp Tracking**: Driver shares live location directly via WhatsApp
5. **Role Flexibility**: Users can be clients or suppliers (transport is order-level)
6. **Environment Control**: All features controlled by environment variables
7. **No Confusion**: Eliminates miscommunication through text messages
8. **Status Flow**: PENDING → CONFIRMED → DISPATCHED → ARRIVED → DELIVERED → CANCELLED (system may also use EXPIRED and REVIEWED)

### WhatsApp Live Location Integration

#### Implementation Steps:
1. **Order Placement**: Capture buyer's phone number and delivery coordinates
2. **Driver Assignment**: Generate WhatsApp and Google Maps links
3. **Driver Interface**: Show two buttons:
   - "Share Live Location with Buyer" (opens WhatsApp)
   - "View Drop-off Point" (opens Google Maps)

#### Example Links Generated:
```typescript
// WhatsApp Live Location Link
const whatsappLink = `https://wa.me/${clientPhone}?text=Hello! I am your delivery driver for order ${orderId}. I am sharing my live location so you can track me.`

// Google Maps Drop-off Link  
const dropOffLink = `https://www.google.com/maps?q=${deliveryLat},${deliveryLng}`
```

#### Driver UI Example:
```
Order #12345  
Customer: Ali Khan  
Phone: +92 300 1234567  
Drop-off: 24.8607, 67.0011  

[ Share Live Location with Buyer ]  (WhatsApp button)  
[ View Drop-off Point on Maps ]     (Google Maps button)  
[ Mark as Delivered ] ✅            (Status update)
```

## Database Schema Design

### 1. Core Entities

#### User Role Management
```prisma
model User {
  id            String    @id @default(cuid())
  name          String?
  email         String?   @unique
  emailVerified DateTime?
  image         String?
  hasOnboarded  Boolean   @default(false)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  role          Role      @default(USER)
  isBanned      Boolean   @default(false)

  // Role conversion tracking
  roleHistory   UserRoleHistory[]
  
  // B2B Marketplace relations
  farms         Farm[]
  orders        Order[]
  offers        Offer[]
  // no transporter relation in MVP
  reviews       Review[]
}

model UserRoleHistory {
  id          String   @id @default(cuid())
  userId      String
  fromRole    Role?
  toRole      Role
  reason      String?
  changedBy   String?  // Admin who changed the role
  createdAt   DateTime @default(now())
  
  user        User     @relation(fields: [userId], references: [id])
  changedByUser User?  @relation("RoleChangedBy", fields: [changedBy], references: [id])
}

enum Role {
  CLIENT
  SUPPLIER
  ADMIN
}
```

#### Farm Profiles with Capacity Management
```prisma
model Farm {
  id                    String    @id @default(cuid())
  ownerId               String
  name                  String
  type                  FarmType  // CHICKEN, EGG, MILK
  subType               String?   // Broiler, Desi, Layer, etc.
  location              Json?     // GPS coordinates, address
  totalCapacity         Json      // Maximum production capacity
  currentSellingCapacity Json     // Available capacity for sale today
  isVerified            Boolean   @default(false)
  rating                Float     @default(0)
  totalOrders           Int       @default(0)
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt
  
  owner                 User      @relation(fields: [ownerId], references: [id])
  orders                Order[]
  offers                Offer[]
  reviews               Review[]
  capacityUpdates       FarmCapacityUpdate[]
}

model FarmCapacityUpdate {
  id              String   @id @default(cuid())
  farmId          String
  previousCapacity Json
  newCapacity     Json
  updateReason    String?
  updatedBy       String
  createdAt       DateTime @default(now())
  
  farm            Farm     @relation(fields: [farmId], references: [id])
  updatedByUser   User     @relation(fields: [updatedBy], references: [id])
}

enum FarmType {
  CHICKEN
  EGG
  MILK
}
```

#### Streamlined Orders & Bids System
```prisma
model Order {
  id                  String    @id @default(cuid())
  buyerId             String
  farmId              String?   // Assigned after bid acceptance
  productType         FarmType
  quantity            Json      // { unit: "kg"|"dozen"|"liters", value: number }
  pricePerUnit        Decimal?  @db.Decimal(18, 2) // Final price after bid acceptance
  totalAmount         Decimal?  @db.Decimal(18, 2) // Final total after bid acceptance
  status              OrderStatus @default(PENDING)
  deliveryAddress     Json      // { coordinates: {lat, lng}, googleMapsUrl: string, fullAddress: string }
  deliveryDate        DateTime
  hasOwnVehicle       Boolean   @default(false) // Buyer's transport preference
  specialRequirements String?
  marketRateReference Decimal   @db.Decimal(18, 2) // Market rate at order creation
  expiresAt           DateTime? // Order expiry (7 days default)
  createdAt           DateTime  @default(now())
  updatedAt           DateTime  @updatedAt
  
  buyer               User      @relation(fields: [buyerId], references: [id])
  farm                Farm?     @relation(fields: [farmId], references: [id])
  bids                Bid[]     // Changed from offers to bids
  payments            Payment[]
  reviews             Review[]
  transportAssignment TransportAssignment?
}

model Bid {
  id                    String      @id @default(cuid())
  orderId               String
  farmId                String
  pricePerUnit          Decimal     @db.Decimal(18, 2)
  totalAmount           Decimal     @db.Decimal(18, 2)
  proposedDeliveryDate  DateTime    // Seller's proposed delivery date
  offersTransport       Boolean     @default(false) // Whether seller provides vehicle
  fuelContributionRequest Decimal   @db.Decimal(5, 2) // Percentage buyer should contribute
  status                BidStatus   @default(PENDING)
  bidAttemptNumber      Int         @default(1) // Track bid attempts (max 3)
  expiresAt             DateTime    // 1 hour expiry
  createdAt             DateTime    @default(now())
  updatedAt             DateTime    @updatedAt
  
  order                 Order       @relation(fields: [orderId], references: [id], onDelete: Cascade)
  farm                  Farm        @relation(fields: [farmId], references: [id], onDelete: Cascade)
  bidResponses          BidResponse[] // Buyer's responses to this bid
  
  @@index([orderId, farmId]) // Index for checking bid count per farm per order
}

model BidResponse {
  id                      String    @id @default(cuid())
  bidId                   String
  buyerId                 String
  action                  BidAction // ACCEPT, REJECT, COUNTER
  
  // Counter offer details (only if action = COUNTER)
  counterPricePerUnit     Decimal?  @db.Decimal(18, 2)
  counterDeliveryDate     DateTime?
  counterTransportOffer   Boolean?  // Counter-offer on transport arrangement
  counterFuelContribution Decimal?  @db.Decimal(5, 2)
  counterOfferAccepted    Boolean   @default(false) // Whether seller accepted this counter offer
  
  // NO TEXT FIELDS - Pure data-driven responses only
  
  createdAt               DateTime  @default(now())
  
  bid                     Bid       @relation(fields: [bidId], references: [id], onDelete: Cascade)
  buyer                   User      @relation(fields: [buyerId], references: [id], onDelete: Cascade)
}

enum OrderStatus {
  PENDING           // Order created, waiting for bids (includes bidding & negotiation)
  EXPIRED           // Bid/order expiry per system rules
  CONFIRMED         // Bid accepted, order confirmed, farm preparing
  DISPATCHED        // Order dispatched for delivery
  ARRIVED           // Order arrived at destination
  DELIVERED         // Order delivered successfully
  CANCELLED         // Order cancelled
  REVIEWED          // Review submitted
}

enum BidStatus {
  PENDING           // Bid submitted, waiting for buyer response
  ACCEPTED          // Bid accepted by buyer
  REJECTED          // Bid rejected by buyer
  COUNTERED         // Buyer sent counter-offer
  EXPIRED           // Bid expired (1 hour timeout)
  WITHDRAWN         // Bid withdrawn by seller
}

enum BidAction {
  ACCEPT            // Buyer accepts the bid
  REJECT            // Buyer rejects the bid
  COUNTER           // Buyer sends counter-offer
}
```

#### Simplified Transport Management (MVP)
```prisma
// Simplified transport - just store driver details and WhatsApp tracking links
model TransportAssignment {
  id                String    @id @default(cuid())
  orderId           String    @unique
  driverName        String?
  driverPhone       String?
  vehicleNumber     String?
  whatsappLocationLink String? // Pre-generated WhatsApp link for live location sharing
  dropOffMapLink    String?   // Google Maps link to buyer's location
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  
  order             Order     @relation(fields: [orderId], references: [id])
}
```

#### Reviews & Payments (Tracking Removed)
```prisma
// No separate Tracking model - order status is sufficient

model Review {
  id                String    @id @default(cuid())
  orderId           String
  farmId            String
  buyerId           String
  rating            Int       // 1-5 stars
  comment           String?
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  
  order             Order     @relation(fields: [orderId], references: [id])
  farm              Farm      @relation(fields: [farmId], references: [id])
  buyer             User      @relation(fields: [buyerId], references: [id])
}

model Payment {
  id                String    @id @default(cuid())
  orderId           String
  amount            Decimal   @db.Decimal(18, 2)
  commission        Decimal   @db.Decimal(18, 2)
  status            PaymentStatus @default(PENDING)
  paymentMethod     String?
  transactionId     String?
  processedAt       DateTime?
  createdAt         DateTime  @default(now())
  
  order             Order     @relation(fields: [orderId], references: [id])
}

enum PaymentStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
  REFUNDED
}
```


