# B2B Farm Products Marketplace Implementation Plan

## Project Overview

This document outlines the implementation plan for transforming the existing application into a B2B marketplace connecting farm owners (sellers) with large consumers (buyers) for livestock and agricultural products in Pakistan.

## Core Business Model

### Marketplace Type
- **B2B Marketplace** for farm products
- **Direct seller-buyer negotiation system** (Pool system to be added later when audience grows)
- **Commission-based revenue model**
- **Transparent tracking and delivery system**
- **Roles**: Seller, Buyer (Transport handled via order-specific details)

### Product Categories
1. **Chicken Farms** (Broiler, Desi, Layer)
2. **Egg Farms** (All types)
3. **Milk Farms** (Future expansion)

## System Architecture

### 1. User Roles & Registration

#### User Role System
The platform supports three main user roles with conversion capabilities:

**Core Roles:**
- **Seller** - Farm owners who sell products
- **Buyer** - Large consumers who purchase products  
- **Admin** - Platform administrators (non-convertible)

**Role Conversion System:**
- Users can convert between Seller and Buyer roles
- All role changes are tracked with timestamps and reasons
- At a time user can have only single role and we keep record with each role so that when user switch in between we can get his records regarding to his role and his previous record cant get disappear
- Admin role remains fixed and cannot be converted

#### Farm Owners (Sellers)
- **Registration Requirements:**
  - Farm capacity verification (Total capacity vs Current selling capacity)
  - Farm type and location details
  - Business license verification
  - Bank account details
  - Daily capacity update capability

#### Buyers (Large Consumers)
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
NEGOTIATION_ENABLED=true
COUNTER_OFFER_ENABLED=true

# Negotiation Settings
NEGOTIATION_TIMEOUT_HOURS=24
MAX_NEGOTIATION_ROUNDS=5
FARE_ADJUSTMENT_STEP_PERCENTAGE=5
MAX_FARE_ADJUSTMENT_PERCENTAGE=50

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

### Direct Order & Negotiation Business Logic

#### 1. Order Creation Flow
```typescript
interface OrderCreation {
  // Buyer places order with specific requirements
  createOrder(orderData: OrderData): Order;
  
  // System validates minimum order requirements
  validateOrderRequirements(order: Order): ValidationResult;
  
  // Notify available sellers about new order
  notifySellers(order: Order): void;
}

interface OrderData {
  productType: 'CHICKEN' | 'EGG' | 'MILK';
  quantity: number;
  unit: 'kg' | 'dozen' | 'liters';
  deliveryAddress: Address;
  deliveryDate: DateTime;
  specialRequirements?: string;
}
```

#### 2. Seller Offer System
```typescript
interface SellerOffer {
  // Sellers view available orders and create offers
  createOffer(orderId: string, offerData: OfferData): Offer;
  
  // Offer includes pricing, transport, and fuel arrangements
  calculateOfferPrice(order: Order, farm: Farm): OfferPrice;
}

interface OfferData {
  farmId: string;
  pricePerUnit: number;
  transportOption: 'SELLER_VEHICLE' | 'BUYER_VEHICLE';
  fuelContribution: number; // Percentage
  estimatedDelivery: DateTime;
  notes?: string;
}
```

#### 3. Negotiation System
```typescript
interface NegotiationSystem {
  // Buyer can counter-offer on seller's offer
  createCounterOffer(offerId: string, counterData: CounterOfferData): CounterOffer;
  
  // Seller can respond to counter-offers
  respondToCounterOffer(counterOfferId: string, response: NegotiationResponse): void;
  
  // System tracks negotiation rounds
  trackNegotiationRounds(offerId: string): NegotiationHistory;
}

interface CounterOfferData {
  proposedPrice: number;
  fuelContribution: number;
  transportOption: 'SELLER_VEHICLE' | 'BUYER_VEHICLE';
  message?: string;
}

interface NegotiationResponse {
  action: 'ACCEPT' | 'REJECT' | 'COUNTER';
  newOffer?: CounterOfferData;
  message?: string;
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

#### 5. Live Tracking System
```typescript
interface LiveTracking {
  // Driver shares location updates
  updateDriverLocation(orderId: string, location: Location): void;
  
  // System sends location updates to buyer and seller
  notifyLocationUpdate(orderId: string, location: Location): void;
  
  // Track delivery progress
  trackDeliveryProgress(orderId: string): DeliveryProgress;
}

interface DeliveryProgress {
  currentLocation: Location;
  estimatedArrival: DateTime;
  deliveryStatus: 'PREPARING' | 'DISPATCHED' | 'IN_TRANSIT' | 'NEAR_DELIVERY' | 'DELIVERED';
  lastUpdate: DateTime;
}
```

### System Flow Summary

#### Complete Order Flow:
```
1. Buyer places order with specific quantity and delivery requirements
2. System validates order meets minimum requirements
3. Available sellers receive notification about new order
4. Sellers create offers with pricing, transport, and fuel arrangements
5. Buyer reviews offers and can:
   - Accept an offer directly
   - Create counter-offers with different terms
   - Reject offers
6. Negotiation continues until agreement or timeout
7. Once offer is accepted:
   - Order moves to "PREPARING" status
   - Transport arrangement is finalized
   - Transporter is assigned (if needed)
8. When ready, order is dispatched with:
   - Vehicle details
   - Driver information
   - Tracking information
9. Live tracking begins with regular location updates
10. Delivery confirmation and payment processing
```

#### Key Benefits:
1. **Direct Communication**: Buyers and sellers negotiate directly
2. **Flexible Negotiation**: Multiple rounds of counter-offers
3. **Transparent Tracking**: Real-time location updates
4. **Role Flexibility**: Users can be buyers or sellers (transport is order-level)
5. **Environment Control**: All features controlled by environment variables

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
  
  ADMIN
  SELLER
  BUYER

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

#### Orders & Offers System
```prisma
model Order {
  id                String    @id @default(cuid())
  buyerId           String
  farmId            String?   // Assigned after offer acceptance
  productType       FarmType
  quantity          Json      // { unit: "kg"|"dozen"|"liters", value: number }
  pricePerUnit      Decimal?  @db.Decimal(18, 2) // Final price after negotiation
  totalAmount       Decimal?  @db.Decimal(18, 2) // Final total after negotiation
  status            OrderStatus @default(PENDING)
  deliveryAddress   Json?
  deliveryDate      DateTime?
  specialRequirements String?
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  
  buyer             User      @relation(fields: [buyerId], references: [id])
  farm              Farm?     @relation(fields: [farmId], references: [id])
  offers            Offer[]
  tracking          Tracking[]
  payments          Payment[]
  reviews           Review[]
  transportAssignment TransportAssignment?
}

model Offer {
  id                String    @id @default(cuid())
  orderId           String
  farmId            String
  pricePerUnit      Decimal   @db.Decimal(18, 2)
  totalAmount       Decimal   @db.Decimal(18, 2)
  transportOption   TransportOption
  fuelContribution  Decimal   @db.Decimal(5, 2) // Percentage
  estimatedDelivery DateTime?
  notes             String?
  status            OfferStatus @default(PENDING)
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  
  order             Order     @relation(fields: [orderId], references: [id])
  farm              Farm      @relation(fields: [farmId], references: [id])
  negotiations      Negotiation[]
}

model Negotiation {
  id                String            @id @default(cuid())
  offerId           String
  initiatorType     InitiatorType
  negotiationType   NegotiationType
  proposedValue     Decimal           @db.Decimal(18, 2)
  message           String?
  status            NegotiationStatus @default(PENDING)
  expiresAt         DateTime?
  createdAt         DateTime          @default(now())
  
  offer             Offer     @relation(fields: [offerId], references: [id])
}

enum OrderStatus {
  PENDING           // Order created, waiting for offers
  OFFERS_RECEIVED   // Offers received, buyer reviewing
  NEGOTIATING       // In negotiation phase
  CONFIRMED         // Offer accepted, preparing
  IN_PREPARATION    // Farm preparing the order
  DISPATCHED        // Order dispatched for delivery
  IN_TRANSIT        // Order in transit
  DELIVERED         // Order delivered
  CANCELLED         // Order cancelled
}

enum OfferStatus {
  PENDING           // Offer submitted, waiting for response
  ACCEPTED          // Offer accepted by buyer
  REJECTED          // Offer rejected by buyer
  NEGOTIATING       // In negotiation
  EXPIRED           // Offer expired
  WITHDRAWN         // Offer withdrawn by seller
}

enum TransportOption {
  SELLER_VEHICLE
  BUYER_VEHICLE
}

enum InitiatorType {
  BUYER
  SELLER
}

enum NegotiationType {
  PRICE_ADJUSTMENT
  FUEL_COST
  TRANSPORT_OPTION
  DELIVERY_TIME
}

enum NegotiationStatus {
  PENDING
  ACCEPTED
  REJECTED
  EXPIRED
  COUNTER_OFFER
}
```

#### Transport Management (MVP)
```prisma
// No standalone Transporter entity in MVP. We only store
// order-specific transport details for tracking purposes.

model TransportAssignment {
  id                String    @id @default(cuid())
  orderId           String    @unique
  vehicleNumber     String?
  driverName        String?
  driverPhone       String?
  estimatedPickup   DateTime?
  estimatedDelivery DateTime?
  status            TransportStatus @default(PENDING)
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  
  order             Order     @relation(fields: [orderId], references: [id])
  locationUpdates   LocationUpdate[]
}

model LocationUpdate {
  id                String    @id @default(cuid())
  transportAssignmentId String
  location          Json      // GPS coordinates
  address           String?
  status            String?   // Current delivery status
  notes             String?
  timestamp         DateTime  @default(now())
  
  transportAssignment TransportAssignment @relation(fields: [transportAssignmentId], references: [id])
}

enum TransportStatus {
  PENDING           // Waiting for transporter assignment
  ASSIGNED          // Transporter assigned
  PICKUP_SCHEDULED  // Pickup scheduled
  PICKED_UP         // Order picked up
  IN_TRANSIT        // Order in transit
  NEAR_DELIVERY     // Near delivery location
  DELIVERED         // Order delivered
  FAILED            // Delivery failed
}
```

#### Tracking & Reviews
```prisma
model Tracking {
  id                String    @id @default(cuid())
  orderId           String
  status            TrackingStatus
  location          Json?     // GPS coordinates
  timestamp         DateTime  @default(now())
  notes             String?
  
  order             Order     @relation(fields: [orderId], references: [id])
}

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

enum TrackingStatus {
  ORDER_CONFIRMED
  PREPARATION_STARTED
  DISPATCHED
  IN_TRANSIT
  NEAR_DELIVERY
  DELIVERED
}

enum PaymentStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
  REFUNDED
}
```


