# B2B Farm Products Marketplace Implementation Plan

## Project Overview

This document outlines the implementation plan for transforming the existing application into a B2B marketplace connecting farm owners (sellers) with large consumers (buyers) for livestock and agricultural products in Pakistan.

## Core Business Model

### Marketplace Type
- **B2B Marketplace** for farm products
- **Direct seller-client negotiation system** (Pool system to be added later when audience grows)
- **Commission-based revenue model**
- **Transparent tracking and delivery system**
- **Roles**: seller, Client (Transport handled via order-specific details)

### Product Categories
1. **Chicken Farms** (Broiler, Desi, Layer)
2. **Egg Farms** (All types)
3. **Milk Farms** (Future expansion)

## System Architecture

### 1. User Roles & Registration

Note on terminology alignment with implementation:
- Throughout this document, "Client" maps to the end-buyer role in the codebase (enum `CLIENT`).
- "seller" maps to the selling farm-owner role in the codebase (enum `seller`).
- The Admin role remains `ADMIN`.

#### User Role System
The platform supports three main user roles with conversion capabilities:

**Core Roles:**
- **seller** - Farm owners who sell products
- **Client** - Large consumers who purchase products  
- **Admin** - Platform administrators (non-convertible)

**Role Conversion System:**
- Users can convert between seller and Client roles
- All role changes are tracked with timestamps and reasons
- At a time user can have only single role and we keep record with each role so that when user switch in between we can get his records regarding to his role and his previous record cant get disappear
- Admin role remains fixed and cannot be converted

#### Farm Owners (sellers)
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

#### 2. Simplified seller Offerding System
```typescript
interface sellerOfferding {
  // sellers view available orders and place offers (max 3 per order)
  placeOffer(orderId: string, offerData: OfferData): Offer;
  
  // Check remaining offer attempts for seller on specific order
  getRemainingOffers(sellerId: string, orderId: string): number;
  
  // Auto-expire offers after 1 hour
  scheduleOfferExpiration(offerId: string): void;
}

interface OfferData {
  farmId: string;
  pricePerUnit: number; // seller's proposed price
  totalAmount: number; // Auto-calculated
  deliveryDate: DateTime; // seller's proposed delivery date
  offersTransport: boolean; // Whether seller provides vehicle
  fuelContributionRequest: number; // Percentage client should contribute (0-100)
  // NO TEXT FIELDS - Pure data-driven offerding only
}
```

#### 3. Three-Phase Negotiation System
```typescript
interface StreamlinedNegotiation {
  // Client responds to each offer with one of three actions
  respondToOffer(offerId: string, response: OfferResponse): OfferResponse;
  
  // seller can accept buyer's counter offer
  acceptCounterOffer(offerResponseId: string): OfferResponse;
  
  // System tracks all offer responses and negotiations
  trackOfferHistory(orderId: string): OfferHistory[];
  
  // Auto-accept best offer if criteria met
  autoAcceptOffer(offerId: string): void;
}

interface OfferResponse {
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

interface OfferHistory {
  offerId: string;
  offerResponseId: string;
  farmName: string;
  originalOffer: OfferData;
  clientResponse: OfferResponse;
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

3. sellers place offers (max 3 per order, 1-hour expiry each):
   - Price per unit, delivery date
   - Transport offer (yes/no)
   - Fuel contribution request (0-100%)
   - Optional notes

4. Client reviews each offer and responds with one of three actions:
   - ACCEPT: Offer is accepted, order confirmed
   - REJECT: Offer rejected with optional reason
   - COUNTER: Buyer proposes different terms (price, date, fuel)

5. For COUNTER responses:
   - seller can accept the counter-offer (sets counterOfferAccepted = true)
   - seller can reject the counter-offer and the offer closes
   - seller can make a new offer (if attempts remaining)
   - When seller accepts counter-offer, order status becomes CONFIRMED

6. Once any offer is ACCEPTED:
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
2. seller submits offer with their terms
3. Buyer responds with COUNTER action, proposing different terms:
   - Different price per unit
   - Different delivery date
   - Different transport arrangement
   - Different fuel contribution percentage
4. seller receives counter offer and can:
   - ACCEPT: Sets counterOfferAccepted = true on the specific OfferResponse, order becomes CONFIRMED
   - REJECT: Counter offer rejected, offer remains COUNTERED status
   - SUBMIT NEW OFFER: If offer attempts remaining, can submit new offer
5. When counter offer is accepted:
   - OfferResponse.counterOfferAccepted becomes true
   - Offer status becomes ACCEPTED
   - Order status becomes CONFIRMED
   - Final terms are the counter offer terms (not original offer)
   - Order proceeds to preparation and delivery phase
```

#### Key Benefits:
1. **Pure Data Negotiation**: No text fields, only numerical values and dates
2. **Fast Decision Making**: 3-phase response system (Accept/Reject/Counter)
3. **Offerirectional Negotiation**: Both buyers and sellers can accept counter offers
4. **Simple WhatsApp Tracking**: Driver shares live location directly via WhatsApp
5. **Role Flexibility**: Users can be clients or sellers (transport is order-level)
6. **Environment Control**: All features controlled by environment variables
7. **No Confusion**: Eliminates miscommunication through text messages
8. **Status Flow**: PENDING → CONFIRMED → DISPATCHED → ARRIVED → DELIVERED → CANCELLED (system may also use EXPIRED and REVIEWED)

### Contract & Recurring Orders System

#### Real-World Scenarios & Use Cases

**Primary Use Cases:**
1. **Daily Milk Supply**: Restaurants, hotels, dairy shops requiring consistent daily milk delivery
2. **Regular Egg Supply**: Bakeries, restaurants needing scheduled egg deliveries
3. **Flexible Intervals**: Businesses with storage constraints requiring every 2-3 day deliveries
4. **Long-term Partnerships**: Establishing reliable supply chains between farms and large consumers

**Business Benefits:**
- **Predictable Revenue**: Farms can plan production based on contract commitments
- **Reduced Transaction Costs**: Eliminates repeated offerding for regular customers
- **Supply Chain Stability**: Ensures consistent product availability for buyers
- **Relationship Building**: Fosters long-term partnerships between farms and buyers

#### Contract System Architecture

##### 1. Contract Creation & Negotiation Flow
```typescript
interface ContractCreation {
  // Buyer creates contract with comprehensive requirements
  createContract(contractData: ContractData): Contract;
  
  // System validates contract requirements
  validateContractRequirements(contract: Contract): ValidationResult;
  
  // Get current market rate for reference
  getCurrentMarketRate(productType: string, location: string): MarketRate;
  
  // Submit contract for seller offerding
  submitContractForOfferding(contractId: string): void;
}

interface ContractData {
  productType: 'CHICKEN' | 'EGG' | 'MILK';
  quantity: number;
  unit: 'kg' | 'dozen' | 'liters';
  deliveryAddress: {
    coordinates: { lat: number, lng: number };
    googleMapsUrl: string;
    fullAddress: string;
  };
  deliveryFrequency: 'DAILY' | 'EVERY_2_DAYS' | 'EVERY_3_DAYS' | 'WEEKLY' | 'CUSTOM';
  customIntervalDays?: number; // For CUSTOM frequency
  startDate: DateTime;
  endDate: DateTime;
  hasOwnVehicle: boolean;
  specialRequirements?: string;
  marketRateReference: number;
  priceAdjustmentClause?: string;
  cancellationPolicy?: string;
  minimumNoticeDays: number;
  
  // Enhanced Delivery Scheduling
  deliveryTimeSlot: {
    startTime: string;    // "08:00"
    endTime: string;      // "10:00"
    timezone: string;     // "PKT"
  };
  includeWeekends: boolean;     // Whether to include weekend deliveries
  includeHolidays: boolean;     // Whether to include holiday deliveries
  preferredDeliveryDays?: number[]; // [1,2,3,4,5] for Mon-Fri, [0,6] for weekends
}
```

##### 2. Contract Offerding & Acceptance System
```typescript
interface ContractOfferding {
  // sellers offer on contracts (similar to regular orders)
  placeContractOffer(contractId: string, offerData: ContractOfferData): ContractOffer;
  
  // Buyer accepts/rejects/counters contract offers
  respondToContractOffer(offerId: string, response: ContractOfferResponse): ContractOfferResponse;
  
  // Contract becomes active after offer acceptance
  activateContract(contractId: string): Contract;
}

interface ContractOfferData {
  farmId: string;
  pricePerUnit: number;
  totalContractValue: number;
  offersTransport: boolean;
  fuelContributionRequest: number;
  priceAdjustmentTerms?: string;
  additionalTerms?: string;
}
```

##### 3. Enhanced Contract Order Generation & Lifecycle Management System
```typescript
interface ContractOrderGeneration {
  // Calculate next delivery dates based on frequency and preferences
  calculateNextDeliveryDates(contract: Contract, fromDate: DateTime): DateTime[];
  
  // Handle special cases (weekends, holidays, custom intervals)
  adjustDeliveryDates(dates: DateTime[], contract: Contract): DateTime[];
  
  // Create individual orders from contract with proper scheduling
  createOrderFromContract(contract: Contract, deliveryDate: DateTime, timeSlot: TimeSlot): Order;
}

interface ContractOrderLifecycle {
  // Order status management with 24-hour timing controls
  updateOrderStatus(orderId: string, newStatus: OrderStatus, reason?: string): Order;
  
  // Auto-confirm orders 24 hours before delivery (SCHEDULED → CONFIRMED)
  autoConfirmOrder(orderId: string): Order;
  
  // Seller cancels order in SCHEDULED status
  sellerCancelScheduledOrder(orderId: string, reason: string, cancelledBy: string): Order;
  
  // Buyer chooses to open cancelled order for offerding (SCHEDULED → PENDING)
  openOrderForOfferding(orderId: string, openedBy: string, reason: string): Order;
  
  // Buyer chooses to cancel order completely (SCHEDULED → CONTRACT_CANCELLED)
  cancelOrderCompletely(orderId: string, reason: string, cancelledBy: string): Order;
  
  // Check if order can be cancelled by seller (only in SCHEDULED status)
  canSellerCancelOrder(orderId: string): boolean;
  
  // Get order lifecycle status
  getOrderLifecycleStatus(orderId: string): OrderLifecycleStatus;
  
  // Track cancellation for pattern detection
  trackCancellationForPattern(orderId: string, cancellationData: CancellationTrackingData): void;
}

interface OrderLifecycleStatus {
  orderId: string;
  currentStatus: OrderStatus;
  contractOrderStatus: string; // "SCHEDULED", "CONFIRMED", "CONTRACT_CANCELLED"
  canSellerCancel: boolean;    // Only true if status is SCHEDULED
  canBuyerOpenForOffers: boolean; // True if seller cancelled and buyer can choose
  autoConfirmedAt?: DateTime;   // When order was auto-confirmed (24 hours before delivery)
  openedForOffersAt?: DateTime;   // When order was opened for offerding
  cancellationReason?: string;
  adminNotes?: string;
}

interface CancellationTrackingData {
  userId: string;
  userRole: 'BUYER' | 'seller';
  contractId?: string;
  orderId: string;
  cancellationReason: string;
  cancellationType: 'CONTRACT_ORDER' | 'REGULAR_ORDER' | 'CONTRACT_CANCELLATION';
}

// Removed ContractDeliverySchedule in favor of representing scheduled deliveries directly as Orders

interface TimeSlot {
  startTime: string;    // "08:00"
  endTime: string;      // "10:00"
  timezone: string;     // "PKT"
}

interface OrderGenerationConfig {
  advanceDays: number;        // Generate orders X days in advance
  expiryHours: number;        // Contract orders expire after X hours
  skipWeekends: boolean;      // Skip weekend deliveries
  skipHolidays: boolean;      // Skip holiday deliveries
  maxPendingOrders: number;   // Maximum pending orders per contract
  cancellationNoticeHours: number; // Minimum notice for cancellation (24 hours = 1 day)
}
```

##### 4. Enhanced Contract Extension & Renewal System (With 24-Hour Advance Notice)
```typescript
interface ContractExtension {
  // Either party can request contract extension (only before contract expiry)
  requestContractExtension(contractId: string, extensionData: ExtensionData): ContractExtension;
  
  // Validate if extension request is allowed (must be 24 hours before last order)
  validateExtensionRequest(contractId: string): ValidationResult;
  
  // Other party responds to extension request
  respondToExtensionRequest(extensionId: string, response: ExtensionResponse): ContractExtension;
  
  // Auto-renewal if enabled
  processAutoRenewal(contractId: string): Contract;
  
  // Check if contract is eligible for extension requests (24 hours before last order)
  isEligibleForExtension(contractId: string): boolean;
  
  // Calculate extension request deadline (24 hours before last order delivery)
  calculateExtensionDeadline(contractId: string): DateTime;
  
  // Check if extension request is within allowed timeframe
  isWithinExtensionWindow(contractId: string): boolean;
}

interface ExtensionData {
  extensionDays: number;
  newEndDate: DateTime;
  reason: string;
  proposedTerms?: {
    priceAdjustment?: number;
    quantityAdjustment?: number;
    frequencyAdjustment?: DeliveryFrequency;
  };
}

interface ExtensionResponse {
  action: 'ACCEPT' | 'REJECT' | 'COUNTER';
  counterProposal?: ExtensionData;
  reason?: string;
}
```

##### 5. Contract Cancellation & Management System
```typescript
interface ContractCancellation {
  // Cancel contract with proper tracking
  cancelContract(contractId: string, cancellationData: CancellationData): Contract;
  
  // Validate if contract can be cancelled
  validateContractCancellation(contractId: string): ValidationResult;
  
  // Handle contract cancellation consequences
  handleContractCancellation(contractId: string): void;
  
  // Get contract cancellation history
  getContractCancellationHistory(contractId: string): CancellationHistory[];
}

interface CancellationData {
  reason: string;
  cancelledBy: string;
  cancellationType: 'BUYER_REQUEST' | 'FARM_UNAVAILABLE' | 'MUTUAL_AGREEMENT' | 'ADMIN_ACTION';
  adminNotes?: string;
}

interface CancellationHistory {
  contractId: string;
  cancelledBy: string;
  cancellationType: string;
  reason: string;
  cancelledAt: DateTime;
  adminNotes?: string;
}

##### 6. Daily Cancellation Monitoring & Pattern Detection
```typescript
interface DailyCancellationMonitoring {
  // Track daily cancellations for pattern detection
  trackDailyCancellation(cancellationData: CancellationTrackingData): void;
  
  // Detect cancellation patterns
  detectCancellationPatterns(userId: string, dateRange: DateRange): PatternDetectionResult;
  
  // Get cancellation statistics for user
  getCancellationStatistics(userId: string, period: string): CancellationStats;
  
  // Flag users with suspicious cancellation patterns
  flagSuspiciousUsers(): SuspiciousUser[];
  
  // Admin review of cancellation patterns
  reviewCancellationPattern(userId: string): CancellationReview;
}

interface PatternDetectionResult {
  userId: string;
  patternType: 'DAILY_CANCELLATIONS' | 'FREQUENT_CANCELLATIONS' | 'SUSPICIOUS_ACTIVITY';
  patternDetails: string;
  cancellationCount: number;
  dateRange: DateRange;
  requiresAdminAction: boolean;
}

interface CancellationStats {
  userId: string;
  totalCancellations: number;
  contractOrderCancellations: number;
  regularOrderCancellations: number;
  contractCancellations: number;
  averageCancellationsPerDay: number;
  mostCommonReasons: string[];
  lastCancellationDate: DateTime;
}

##### 7. Contract Performance Tracking & Analytics
```typescript
interface ContractAnalytics {
  // Track contract performance metrics
  updateContractMetrics(contractId: string, orderId: string): void;
  
  // Calculate performance indicators
  calculatePerformanceMetrics(contractId: string): ContractMetrics;
  
  // Generate contract reports
  generateContractReport(contractId: string): ContractReport;
  
  // Admin audit trail for contract orders
  getContractAuditTrail(contractId: string): ContractAuditEntry[];
}

interface ContractMetrics {
  totalOrdersGenerated: number;
  totalValueDelivered: number;
  averageOrderValue: number;
  onTimeDeliveryRate: number;      // Percentage
  customerSatisfaction: number;    // Average rating
  contractUtilizationRate: number; // Percentage of contract value utilized
  extensionRequests: number;
  cancellationRate: number;
}
```

#### Contract System Flow Summary

##### Contract Creation & Activation Flow:
```
1. Buyer creates contract with:
   - Product type, quantity, delivery frequency
   - Start/end dates, delivery address
   - Delivery time slot (e.g., 8:00 AM - 10:00 AM)
   - Weekend/holiday preferences
   - Special requirements and terms
   - System stores current market rate for reference

2. System validates contract and makes it available for offerding

3. sellers place offers on contract:
   - Price per unit, transport offer
   - Additional terms and conditions
   - Price adjustment clauses

4. Buyer reviews offers and responds:
   - ACCEPT: Contract becomes active
   - REJECT: Offer rejected
   - COUNTER: Negotiate terms

5. Once offer is accepted:
   - Contract status: ACTIVE
   - System calculates delivery dates for the entire contract period
   - System begins generating orders for upcoming delivery dates (no separate schedule table)
```

##### Corrected Contract Order Generation & Lifecycle Flow:
```
1. When contract becomes active:
   - Calculate all delivery dates for the contract period
   - Apply frequency rules (daily, every 2 days, etc.)
   - Respect weekend/holiday preferences

2. System checks active contracts daily for order generation:
   - Find scheduled deliveries within advance period (e.g., 1 day ahead)
   - Generate individual orders for upcoming deliveries

3. Each generated order includes:
   - Contract ID reference
   - isRecurringOrder = true
   - contractOrderSeq number
   - Scheduled delivery date and time slot
   - canCancelUntil timestamp (24 hours before delivery)
   - All contract terms (price, quantity, address)

4. Corrected Order Lifecycle Management:
   - SCHEDULED: Order created, 24+ hours before delivery (seller can cancel)
   - CONFIRMED: Order auto-confirmed 24 hours before delivery (no one can cancel)
   - PENDING: Order opened for offerding after seller cancellation (normal order flow)
   - CONTRACT_CANCELLED: Order cancelled completely (buyer chose not to open for offerding)

5. Seller Cancellation & Buyer Choice Flow:
   - Seller can cancel order only in SCHEDULED status (24+ hours before delivery)
   - Seller must provide cancellation reason
   - System tracks cancellation for pattern detection
   - Buyer gets choice: Open for offerding (SCHEDULED → PENDING) or Cancel completely (SCHEDULED → CONTRACT_CANCELLED)
   - If opened for offerding, order follows normal order flow with contract tracking

6. Auto-Confirmation Process:
   - 24 hours before delivery: SCHEDULED → CONFIRMED (automatic)
   - Once CONFIRMED: No one can cancel, both parties responsible
   - Order follows normal flow: CONFIRMED → DISPATCHED → DELIVERED

7. Daily Cancellation Monitoring:
   - System tracks all cancellations with reasons
   - Detects patterns (daily cancellations, frequent cancellations)
   - Flags suspicious users for admin review
   - Admin can take action based on patterns

8. System updates contract metrics after each delivery
```

##### Enhanced Contract Extension Flow (With 24-Hour Advance Notice):
```
1. Extension request validation:
   - Extension requests can only be made before contract expiry
   - Must be requested at least 7 days before contract end date
   - Must be requested at least 24 hours before last order delivery
   - System validates eligibility before allowing request

2. Either party requests extension:
   - Specifies extension period
   - Provides reason for extension
   - Can propose new terms (price, quantity, frequency)
   - System sets extensionRequestDeadline (24 hours before last order)

3. Other party receives notification and can:
   - ACCEPT: Extension approved, contract extended
   - REJECT: Extension denied with reason
   - COUNTER: Propose different extension terms

4. If extension accepted:
   - Contract endDate updated
   - System generates additional delivery schedule for extended period
   - Extension tracked in contract history
   - Both parties can view updated calendar

5. If auto-renewal enabled:
   - System automatically extends contract
   - Notifies both parties
   - Continues order generation
   - Generates new delivery schedule

6. Extension deadline enforcement:
   - Once last order is within 24 hours, no more extension requests allowed
   - System automatically locks extension requests
   - Clear notification to both parties about deadline
```

##### Contract Cancellation Flow:
```
1. Contract cancellation request:
   - Either party can request contract cancellation
   - Must provide reason and cancellation type
   - Admin can also cancel contracts with proper justification

2. Cancellation validation:
   - System checks if contract can be cancelled
   - Validates cancellation type and reason
   - Checks for pending orders and deliveries

3. Cancellation processing:
   - Updates contract status to CANCELLED
   - Records cancellation details (reason, type, timestamp)
   - Handles pending orders (cancel or open for offerding)
   - Notifies both parties

4. Post-cancellation actions:
   - Cancelled orders can be opened for offerding
   - System maintains complete audit trail
   - Admin can view all cancellation details
   - Contract metrics updated with cancellation data
```

#### Key Benefits of Enhanced Contract System:
1. **Automated Operations**: Reduces manual order placement for regular customers
2. **Predictable Supply**: Ensures consistent product availability with scheduled deliveries
3. **Relationship Building**: Fosters long-term partnerships
4. **Performance Tracking**: Comprehensive analytics on contract performance
5. **Flexible Terms**: Supports various delivery frequencies and custom intervals
6. **Extension Management**: Easy contract renewal and extension process with timing controls
7. **Scalable Architecture**: Can handle multiple contracts per farm/buyer
8. **Integration**: Seamlessly works with existing order and payment systems
9. **Google Calendar-like Scheduling**: Complete delivery schedule visibility for both parties
10. **Time Slot Management**: Precise delivery time windows (e.g., 8:00 AM - 10:00 AM)
11. **24-Hour Auto-Confirmation**: Orders auto-confirm 24 hours before delivery, ensuring commitment
12. **Weekend/Holiday Control**: Configurable weekend and holiday delivery preferences
13. **Centralized Order Management**: Contract orders follow same flow as regular orders
14. **Extension Timing Control**: Extension requests restricted to 24 hours before last order
15. **Corrected Order Lifecycle**: Clear status progression (SCHEDULED → CONFIRMED → normal flow)
16. **Seller Cancellation with Buyer Choice**: Seller can cancel in SCHEDULED status, buyer chooses to open for offerding or cancel completely
17. **Normal Order Flow for Offerding**: Cancelled orders become PENDING and follow normal order flow with contract tracking
18. **Daily Cancellation Monitoring**: System tracks cancellation patterns and flags suspicious users
19. **Admin Pattern Detection**: Admin can review and take action on frequent cancellations
20. **Comprehensive Audit Trail**: Every action tracked with timestamps, reasons, and user attribution
21. **Better Field Abbreviations**: Easy-to-understand field names (contractOrderSeq, scheduledDelDate, etc.)
24. **Contract Relationship Tracking**: Orders opened for offerding maintain contract relationship for admin visibility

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

### Activity Display Rules (Dashboard)

To keep the dashboard concise and consistent, only the following activity types are displayed. These can be adjusted centrally if needed.

- Order Activities (independent orders only; isRecurringOrder = false):
  - ORDER_CONFIRMED
  - ORDER_DISPATCHED
  - ORDER_ARRIVED
  - ORDER_DELIVERED
  - ORDER_CANCELLED
  - ORDER_REPORTED

- Contract Activities (includes both contract events and their generated order activities):
  - Contract: CONTRACT_CONFIRMED, CONTRACT_PAUSED, CONTRACT_CANCELLED, CONTRACT_TERMINATED
  - Order-in-Contract: ORDER_CONFIRMED, ORDER_DISPATCHED, ORDER_ARRIVED, ORDER_DELIVERED, ORDER_CANCELLED

Rationale:
- Reduces noise by focusing on the most relevant lifecycle events.
- Avoids duplication by hiding contract-generated orders from the independent order activity list.

Control Surface:
- These rules are currently configured in UI components and can be promoted to environment variables later, e.g.:

```env
# Dashboard Activity Visibility (comma-separated allowed types)
DASHBOARD_ALLOWED_ORDER_ACTIVITIES=ORDER_CONFIRMED,ORDER_DISPATCHED,ORDER_ARRIVED,ORDER_DELIVERED,ORDER_CANCELLED,ORDER_REPORTED
DASHBOARD_ALLOWED_CONTRACT_ACTIVITIES=CONTRACT_CONFIRMED,CONTRACT_PAUSED,CONTRACT_CANCELLED,CONTRACT_TERMINATED
DASHBOARD_ALLOWED_CONTRACT_ORDER_ACTIVITIES=ORDER_CONFIRMED,ORDER_DISPATCHED,ORDER_ARRIVED,ORDER_DELIVERED,ORDER_CANCELLED

# Orders list scope
DASHBOARD_ORDER_ACTIVITIES_EXCLUDE_RECURRING=true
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
  seller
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

#### Streamlined Orders & Offers System
```prisma
model Order {
  id                  String    @id @default(cuid())
  buyerId             String
  farmId              String?   // Assigned after offer acceptance
  productType         FarmType
  quantity            Json      // { unit: "kg"|"dozen"|"liters", value: number }
  pricePerUnit        Decimal?  @db.Decimal(18, 2) // Final price after offer acceptance
  totalAmount         Decimal?  @db.Decimal(18, 2) // Final total after offer acceptance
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
  offers                Offer[]     // Changed from offers to offers
  payments            Payment[]
  reviews             Review[]
  transportAssignment TransportAssignment?
}

model Offer {
  id                    String      @id @default(cuid())
  orderId               String
  farmId                String
  pricePerUnit          Decimal     @db.Decimal(18, 2)
  totalAmount           Decimal     @db.Decimal(18, 2)
  proposedDeliveryDate  DateTime    // Seller's proposed delivery date
  offersTransport       Boolean     @default(false) // Whether seller provides vehicle
  fuelContributionRequest Decimal   @db.Decimal(5, 2) // Percentage buyer should contribute
  status                OfferStatus   @default(PENDING)
  offerAttemptNumber      Int         @default(1) // Track offer attempts (max 3)
  expiresAt             DateTime    // 1 hour expiry
  createdAt             DateTime    @default(now())
  updatedAt             DateTime    @updatedAt
  
  order                 Order       @relation(fields: [orderId], references: [id], onDelete: Cascade)
  farm                  Farm        @relation(fields: [farmId], references: [id], onDelete: Cascade)
  offerResponses          OfferResponse[] // Buyer's responses to this offer
  
  @@index([orderId, farmId]) // Index for checking offer count per farm per order
}

model OfferResponse {
  id                      String    @id @default(cuid())
  offerId                   String
  buyerId                 String
  action                  OfferAction // ACCEPT, REJECT, COUNTER
  
  // Counter offer details (only if action = COUNTER)
  counterPricePerUnit     Decimal?  @db.Decimal(18, 2)
  counterDeliveryDate     DateTime?
  counterTransportOffer   Boolean?  // Counter-offer on transport arrangement
  counterFuelContribution Decimal?  @db.Decimal(5, 2)
  counterOfferAccepted    Boolean   @default(false) // Whether seller accepted this counter offer
  
  // NO TEXT FIELDS - Pure data-driven responses only
  
  createdAt               DateTime  @default(now())
  
  offer                     Offer       @relation(fields: [offerId], references: [id], onDelete: Cascade)
  buyer                   User      @relation(fields: [buyerId], references: [id], onDelete: Cascade)
}

enum OrderStatus {
  PENDING           // Order created, waiting for offers (includes offerding & negotiation)
  EXPIRED           // Offer/order expiry per system rules
  CONFIRMED         // Offer accepted, order confirmed, farm preparing
  DISPATCHED        // Order dispatched for delivery
  ARRIVED           // Order arrived at destination
  DELIVERED         // Order delivered successfully
  CANCELLED         // Order cancelled
  REVIEWED          // Review submitted
}

enum OfferStatus {
  PENDING           // Offer submitted, waiting for buyer response
  ACCEPTED          // Offer accepted by buyer
  REJECTED          // Offer rejected by buyer
  COUNTERED         // Buyer sent counter-offer
  EXPIRED           // Offer expired (1 hour timeout)
  WITHDRAWN         // Offer withdrawn by seller
}

enum OfferAction {
  ACCEPT            // Buyer accepts the offer
  REJECT            // Buyer rejects the offer
  COUNTER           // Buyer sends counter-offer
}
```

#### Enhanced Contract & Recurring Orders System
```prisma
enum ContractStatus {
  PENDING         // Contract submitted, waiting for acceptance
  CONFIRMED       // Contract confirmed by buyer or seller
  ACTIVE          // Contract active, generating orders
  PAUSED          // Contract temporarily paused
  EXPIRED         // Contract expired naturally
  CANCELLED       // Contract cancelled by either party
  TERMINATED      // Contract terminated due to breach
}

enum DeliveryFrequency {
  DAILY           // Every day
  EVERY_2_DAYS    // Every 2 days
  EVERY_3_DAYS    // Every 3 days
  WEEKLY          // Once per week
  CUSTOM          // Custom interval (stored in customIntervalDays)
}

enum ContractExtensionStatus {
  PENDING         // Extension request pending
  ACCEPTED        // Extension accepted by other party
  REJECTED        // Extension rejected
  EXPIRED         // Extension request expired
}

model Contract {
  id                    String                @id @default(cuid())
  buyerId               String
  farmId                String?
  productType           FarmType
  quantity              Json                  // { unit: "kg"|"dozen"|"liters", value: number }
  pricePerUnit          Decimal?              @db.Decimal(18, 2) // Final price after negotiation
  totalContractValue    Decimal?              @db.Decimal(18, 2) // Estimated total value
  status                ContractStatus        @default(PENDING)
  
  // Delivery Configuration
  deliveryAddress       Json                  // { coordinates: {lat, lng}, googleMapsUrl: string, fullAddress: string }
  deliveryFrequency     DeliveryFrequency
  customIntervalDays    Int?                  // For CUSTOM frequency (e.g., every 5 days)
  startDate             DateTime
  endDate               DateTime
  hasOwnVehicle         Boolean               @default(false)
  
  // Delivery Time Configuration
  deliveryTimeSlot      Json                  // { startTime: "08:00", endTime: "10:00", timezone: "PKT" }
  includeWeekends       Boolean               @default(false) // Whether to include weekend deliveries
  includeHolidays       Boolean               @default(false) // Whether to include holiday deliveries
  preferredDeliveryDays Json?                 // [1,2,3,4,5] for Mon-Fri, [0,6] for weekends
  
  // Contract Terms
  marketRateReference   Decimal               @db.Decimal(18, 2) // Market rate at contract creation
  minimumNoticeDays     Int                   @default(1) // Minimum notice for cancellation (1 day before delivery)
  
  // Extension Management
  isExtendable          Boolean               @default(true)
  maxExtensionDays      Int?                  // Maximum days contract can be extended
  autoRenewal           Boolean               @default(false)
  autoRenewalDays       Int?                  // Auto-renew for X days if not cancelled
  extensionRequestDeadline DateTime?          // Last date when extension can be requested (24 hours before last order)
  lastOrderDeliveryDate DateTime?             // Delivery date of last order in contract
  
  // Tracking & Analytics
  totalOrdersGenerated  Int                   @default(0)
  totalValueDelivered   Decimal               @default(0) @db.Decimal(18, 2)
  avgOrderValue         Decimal               @default(0) @db.Decimal(18, 2)
  
  // Timestamps
  createdAt             DateTime              @default(now())
  updatedAt             DateTime              @updatedAt
  activatedAt           DateTime?
  lastOrderGeneratedAt  DateTime?
  
  // Relations
  buyer                 User                  @relation(name: "ContractBuyer", fields: [buyerId], references: [id], onDelete: Cascade)
  farm                  Farm?                 @relation(fields: [farmId], references: [id])
  orders                Order[]               @relation(name: "ContractOrders")
  contractOffers          ContractOffer[]
  extensions            ContractExtension[]
  orderCancellations    OrderCancellation[]
  cancellation          ContractCancellation?
  activities            Activity[]            @relation("ContractActivities")
}

model ContractExtension {
  id                    String                      @id @default(cuid())
  contractId            String
  requestedBy           String                      // User ID who requested extension
  extensionDays         Int                         // Number of days to extend
  newEndDate            DateTime                    // Proposed new end date
  reason                String?                     // Reason for extension
  status                ContractExtensionStatus     @default(PENDING)
  respondedBy           String?                     // User ID who responded
  responseReason        String?                     // Reason for acceptance/rejection
  createdAt             DateTime                    @default(now())
  respondedAt           DateTime?
  expiresAt             DateTime                    // Extension request expires after 7 days
  
  // Optional renegotiation of existing contract terms
  proposedPricePerUnit        Decimal?              @db.Decimal(18, 2)
  proposedTotalContractValue  Decimal?              @db.Decimal(18, 2)
  proposedStartDate           DateTime?
  proposedEndDate             DateTime?
  proposedDeliveryFrequency   DeliveryFrequency?
  proposedCustomIntervalDays  Int?
  proposedDeliveryTimeSlot    Json?                 // { startTime, endTime, timezone }
  proposedIncludeWeekends     Boolean?
  proposedIncludeHolidays     Boolean?
  proposedPreferredDeliveryDays Json?               // array of weekday ints
  
  contract              Contract                    @relation(fields: [contractId], references: [id], onDelete: Cascade)
  requestedByUser       User                        @relation(name: "ContractExtensionRequestedBy", fields: [requestedBy], references: [id])
  respondedByUser       User?                       @relation(name: "ContractExtensionRespondedBy", fields: [respondedBy], references: [id])
}
```

#### Enhanced Order Model for Contract Support
```prisma
model Order {
  id                  String       @id @default(cuid())
  buyerId             String
  farmId              String?
  contractId          String?      // Link to contract if this is a recurring order
  productType         FarmType
  quantity            Json
  pricePerUnit        Decimal?     @db.Decimal(18, 2)
  totalAmount         Decimal?     @db.Decimal(18, 2)
  status              OrderStatus  @default(PENDING)
  deliveryAddress     Json
  deliveryDate        DateTime     // Date of delivery
  deliveryTimeSlot    Json?        // { startTime: "08:00", endTime: "10:00", timezone: "PKT" }
  hasOwnVehicle       Boolean      @default(false)
  specialRequirements String?
  marketRateReference Decimal      @db.Decimal(18, 2)
  expiresAt           DateTime?
  hasReview           Boolean      @default(false)
  reviewedAt          DateTime?
  
  // Enhanced Contract-specific fields
  isRecurringOrder    Boolean      @default(false) // True if generated from contract
  contractOrderSequence Int?       // Sequence number within the contract (1, 2, 3...)
  scheduledDeliveryDate DateTime?  // Original scheduled date from contract
  scheduledDeliveryTimeSlot Json?  // Original scheduled time slot from contract
  
  // Cancellation policy
  canCancelUntil      DateTime?    // Last date/time when order can be cancelled (usually 1 day before delivery)
  cancellationReason  String?      // Reason for cancellation if cancelled
  
  createdAt           DateTime     @default(now())
  updatedAt           DateTime     @updatedAt

  buyer               User         @relation(fields: [buyerId], references: [id])
  farm                Farm?        @relation(fields: [farmId], references: [id])
  contract            Contract?    @relation(name: "ContractOrders", fields: [contractId], references: [id])
  contractDeliverySchedule ContractDeliverySchedule?
  offers                Offer[]
  payments            Payment[]
  reviews             Review[]
  transportAssignment TransportAssignment?
  cancellation        OrderCancellation?
  activities          OrderActivity[]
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


