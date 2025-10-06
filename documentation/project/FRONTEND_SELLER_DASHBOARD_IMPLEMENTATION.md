# Frontend Seller Dashboard Implementation Guide

**Status**: 🚧 In Progress  
**Last Updated**: October 1, 2025

## Overview

This document tracks the implementation of the Seller Dashboard for farmers in the Pakistan Livestock B2B Marketplace. The dashboard provides farmers with comprehensive analytics, order management, and farm management capabilities.

---

## Architecture

### Component Structure

```
apps/dashboard/src/
├── app/[locale]/(dashboard)/
│   └── _components/
│       └── Seller/
│           ├── index.ts                          ✅ Exports
│           ├── SellerDashboard.tsx              🚧 Main container
│           ├── SellerAnalyticsCard.tsx          🚧 Analytics overview
│           ├── SellerPendingOrders.tsx          🚧 Pending orders list
│           ├── SellerFarmsList.tsx              🚧 Farms list
│           ├── FarmDetailsView.tsx              🚧 Farm analytics
│           └── CreateFarmForm.tsx               🚧 Farm registration
└── lib/
    └── mock/
        └── sellerData.ts                        ✅ Mock data
```

### Data Flow

```
Mock Data (sellerData.ts)
    ↓
Seller Components
    ↓
UI Components (@package/ui)
```

---

## Features Implementation

### ✅ Phase 1: Mock Data Setup

**Completed**:
- [x] Create `sellerData.ts` with comprehensive mock data
- [x] Define `SellerMetrics` type with 60-day evaluation metrics
- [x] Define `FarmListItem` and `FarmAnalytics` types
- [x] Define `SellerPendingOrder` type
- [x] Create `SELLER_LEVEL_REQUIREMENTS` constants
- [x] Mock data for:
  - Seller metrics with progress tracking
  - 3 sample farms (Chicken, Egg, Milk)
  - 5 pending orders
  - Farm analytics for each farm

**Mock Data Structure**:

```typescript
// Seller Metrics
{
  userId, sellerLevel, sellerSince,
  lastEvaluatedAt, nextEvaluationDate, evaluationCycle,
  ordersCompleted60d, earnings60d, averageRating60d,
  completionRate60d, onTimeDeliveryRate60d,
  lifetimeOrders, lifetimeEarnings, lifetimeRating,
  reportedOrdersLast30Days,
  progressToNextLevel: {
    currentLevel, nextLevel,
    requirements: { ordersCompleted, earnings, rating, ... },
    overallProgress: 83
  }
}
```

---

### 🚧 Phase 2: Analytics Card Component

**Status**: In Progress

**Component**: `SellerAnalyticsCard.tsx`

**Features**:
- [ ] Display current seller level with badge
- [ ] Show key metrics (earnings, orders, ratings)
- [ ] Progress bar toward next level
- [ ] Individual requirement indicators
- [ ] Next evaluation date countdown
- [ ] Color-coded status indicators
- [ ] Responsive grid layout

**Design Requirements**:
- Clean card layout with sections
- Green/Red/Amber color coding for metrics
- Progress visualization
- Clear typography hierarchy
- Mobile-responsive

**Key Metrics Display**:
1. **Header Section**:
   - Seller level badge
   - Days until next evaluation
   - Overall progress percentage

2. **Current Cycle Performance** (left column):
   - Shows days since last evaluation (dynamic calculation)
   - Orders completed: 45/50
   - Earnings: PKR 2.45M/2.5M
   - Average rating: 4.7/4.7 ⭐
   - Completion rate: 95.5%/95%
   - On-time delivery: 93.2%/92%
   - Reports: 1/2 (max allowed)
   - **Note**: Metrics are tracked from last evaluation date, not fixed 60-day window

3. **Lifetime Stats** (right column):
   - Total orders: 128
   - Total earnings: PKR 6.89M
   - Lifetime rating: 4.6 ⭐

---

### 🚧 Phase 3: Pending Orders List

**Status**: In Progress

**Component**: `SellerPendingOrders.tsx`

**Features**:
- [ ] List all pending orders
- [ ] Filter by product type
- [ ] Sort by delivery date / potential earnings
- [ ] Show bid status for each order
- [ ] Quick action buttons (View, Bid, Counter)
- [ ] Expiry countdown timers
- [ ] Contract order indicator
- [ ] Responsive table/card layout

**Data Display**:
- Order ID
- Product type & quantity
- Buyer location
- Delivery date & time slot
- Transport requirement
- My bid status (NO_BID, PENDING, COUNTERED)
- Number of competing bids
- Potential earnings
- Time until expiry
- Quick actions

**States**:
- No pending orders (empty state)
- Loading state
- Error state
- Filtered results

---

### 🚧 Phase 4: Farms List & Management

**Status**: In Progress

**Component**: `SellerFarmsList.tsx`

**Features**:
- [ ] Display all farms in grid/list view
- [ ] Show farm type, capacity, verification status
- [ ] Active contracts count
- [ ] Total orders count
- [ ] Quick stats per farm
- [ ] "Create Farm" button
- [ ] "View Details" button per farm
- [ ] Filter by farm type
- [ ] Sort options

**Farm Card Display**:
- Farm name
- Type badge (Chicken/Egg/Milk)
- Verification badge
- Location
- Capacity (current/total)
- Active contracts: 3
- Total orders: 87
- Recent activity indicator

---

### 🚧 Phase 5: Farm Details View

**Status**: In Progress

**Component**: `FarmDetailsView.tsx`

**Features**:
- [ ] Comprehensive farm analytics
- [ ] 30-day performance metrics
- [ ] Order status breakdown
- [ ] Contract summary
- [ ] Capacity utilization chart
- [ ] Recent orders list
- [ ] Capacity update history
- [ ] Edit farm button
- [ ] Back navigation

**Analytics Sections**:
1. **Overview**:
   - Farm details
   - Verification status
   - Creation date

2. **30-Day Performance**:
   - Orders completed: 28
   - Revenue: PKR 1.68M
   - Average order value: PKR 60K

3. **Order Status**:
   - Pending: 3
   - Confirmed: 2
   - Dispatched: 1

4. **Contracts**:
   - Total contracts: 5
   - Active contracts: 3
   - Active value: PKR 4.5M

5. **Capacity**:
   - Total: 5,000 kg/day
   - Selling: 3,500 kg/day
   - Utilization: 70%

---

### 🚧 Phase 6: Create Farm Form

**Status**: In Progress

**Component**: `CreateFarmForm.tsx`

**Features**:
- [ ] Multi-step form wizard
- [ ] Farm basic info (name, type)
- [ ] Location selection (map integration?)
- [ ] Capacity configuration
- [ ] Subtype selection based on farm type
- [ ] Validation
- [ ] Submit with loading state
- [ ] Success/error feedback

**Form Fields**:
1. **Basic Information**:
   - Farm name (required)
   - Farm type (CHICKEN/EGG/MILK)
   - Subtype (conditional on type)

2. **Location**:
   - Full address
   - City/Province
   - Coordinates (optional)

3. **Capacity**:
   - Total capacity (with unit)
   - Current selling capacity
   - Unit selection based on type

4. **Additional**:
   - Description (optional)
   - Verification documents (optional)

---

## UI/UX Guidelines

### Color Coding System

**Seller Levels**:
- 🌱 New Seller: Gray (`bg-gray-500`)
- ⭐ Level 1: Blue (`bg-blue-500`)
- ⭐⭐ Level 2: Purple (`bg-purple-500`)
- 👑 Top Rated: Amber (`bg-amber-500`)
- 💎 Ace: Gradient (`bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600`)

**Status Colors**:
- Success/Met: Green (`text-green-600`)
- Warning: Amber (`text-amber-600`)
- Danger/Not Met: Red (`text-red-600`)
- Neutral: Gray (`text-gray-600`)

**Farm Types**:
- 🐔 Chicken: Orange
- 🥚 Egg: Yellow
- 🥛 Milk: Blue

### Typography

- **Headers**: Bold, large text with clear hierarchy
- **Metrics**: Large numbers with smaller unit labels
- **Status**: Bold with color coding
- **Secondary text**: Muted gray

### Spacing

- Card padding: `p-6`
- Section spacing: `space-y-6`
- Grid gaps: `gap-4` or `gap-6`
- Consistent margins

---

## Integration Points

### API Integration (Future)

When moving from mock to real data:

```typescript
// Replace mock imports
import { mockSellerMetrics, mockFarms } from "@/lib/mock/sellerData"

// With tRPC hooks
import { api } from "@/lib/trpc/client"
const { data: metrics } = api.seller.getMetrics.useQuery()
const { data: farms } = api.seller.getFarms.useQuery()
```

### Expected tRPC Endpoints

```typescript
// packages/api/src/routers/seller.ts
export const sellerRouter = createTRPCRouter({
  getMetrics: protectedProcedure.query(async ({ ctx }) => {
    // Return SellerMetrics for current user
  }),
  
  getFarms: protectedProcedure.query(async ({ ctx }) => {
    // Return Farm[] for current user
  }),
  
  getFarmAnalytics: protectedProcedure
    .input(z.object({ farmId: z.string() }))
    .query(async ({ ctx, input }) => {
      // Return FarmAnalytics
    }),
  
  getPendingOrders: protectedProcedure.query(async ({ ctx }) => {
    // Return pending orders where user can bid
  }),
  
  createFarm: protectedProcedure
    .input(createFarmSchema)
    .mutation(async ({ ctx, input }) => {
      // Create new farm
    })
})
```

---

## Testing Checklist

### Component Testing
- [ ] Analytics card renders correctly with mock data
- [ ] Progress bars show correct percentages
- [ ] Pending orders list displays all orders
- [ ] Farm list shows all farms
- [ ] Farm details displays analytics
- [ ] Create farm form validates inputs

### Responsive Testing
- [ ] Desktop (1920x1080)
- [ ] Laptop (1366x768)
- [ ] Tablet (768x1024)
- [ ] Mobile (375x667)

### Interaction Testing
- [ ] Navigation between views
- [ ] Filter and sort functionality
- [ ] Form submission
- [ ] Error handling
- [ ] Loading states

---

## Known Issues & TODOs

### Current Issues
- None yet (just started implementation)

### Future Enhancements
- [ ] Real-time countdown timers for order expiry
- [ ] Charts/graphs for analytics visualization
- [ ] Export analytics reports
- [ ] Notification system for new orders
- [ ] Bulk bid actions
- [ ] Farm comparison view
- [ ] Advanced filtering options
- [ ] Print-friendly views

---

## Dependencies

### UI Components Needed
- `Card`, `CardHeader`, `CardTitle`, `CardContent` ✅
- `Button` ✅
- `Badge` ✅
- `Progress` (for progress bars)
- `Table`, `TableHeader`, `TableRow`, etc.
- `Tabs` (for farm details sections)
- `Dialog` (for create farm modal?)
- `Select`, `Input`, `Textarea` (for forms)
- `Alert` (for messages)

### Utilities
- Date formatting (date-fns or similar)
- Number formatting (for currency)
- Countdown timer hooks

---

## Migration Path

### From Mock to Production

1. **Phase 1**: Complete UI with mock data ← *Current*
2. **Phase 2**: Implement tRPC endpoints
3. **Phase 3**: Connect components to real API
4. **Phase 4**: Add real-time features
5. **Phase 5**: Performance optimization

---

## Changelog

### 2025-10-01 - Updated Analytics Display ✅

**Enhancement**:
- ✅ Changed "60-Day Performance" to "Current Cycle Performance"
- ✅ Added dynamic calculation showing days since last evaluation
- ✅ Makes it clearer that metrics are tracked from the last evaluation date
- ✅ Helps sellers understand their performance in the current evaluation cycle

### 2025-10-01 - Phase 1 Complete ✅

**Mock Data & Setup**:
- ✅ Created mock data structure in `sellerData.ts`
- ✅ Defined all TypeScript types
- ✅ Created comprehensive mock datasets
- ✅ Implementation documentation created

**Component Development - ALL COMPLETE**:
- ✅ **SellerAnalyticsCard.tsx** - Beautiful analytics card with:
  - Level badge with dynamic coloring
  - Days until next evaluation countdown
  - Overall progress bar to next level
  - 60-day performance metrics with requirement tracking
  - Lifetime statistics
  - Evaluation cycle information
  - Smart tips for level advancement
  
- ✅ **SellerPendingOrders.tsx** - Comprehensive pending orders list with:
  - Filter by product type (Chicken/Egg/Milk)
  - Sort by delivery date or potential earnings
  - Individual order cards with full details
  - Bid status tracking (No Bid, Pending, Countered, Rejected)
  - Real-time expiry countdown
  - Contract order indicators
  - Quick action buttons
  - Expiring soon warnings
  
- ✅ **SellerFarmsList.tsx** - Farm management interface with:
  - Grid layout of farm cards
  - Filter by farm type
  - Verification status badges
  - Quick stats per farm (capacity, orders, contracts)
  - Create farm button
  - View analytics button per farm
  - Empty states with helpful messages
  
- ✅ **FarmDetailsView.tsx** - Detailed farm analytics with:
  - Comprehensive overview cards
  - 30-day performance metrics
  - Order status breakdown
  - Contract summary
  - Capacity utilization with progress visualization
  - Recent activity tracking
  - Lifetime statistics
  - Edit farm button
  - Back navigation
  
- ✅ **CreateFarmForm.tsx** - Multi-step farm creation with:
  - 3-step wizard (Basic Info → Location → Capacity)
  - Step progress indicator
  - Dynamic subtype options based on farm type
  - Province dropdown
  - Unit-aware capacity inputs
  - Real-time validation
  - Utilization percentage preview
  - Loading states
  - Error handling
  
- ✅ **SellerDashboard.tsx** - Main container with:
  - View state management (dashboard/farm-details/create-farm)
  - Navigation between views
  - Mock data integration
  - Clean component composition

**Exports & Integration**:
- ✅ All components exported from `index.ts`
- ✅ No linter errors
- ✅ TypeScript types properly defined
- ✅ Responsive design implemented
- ✅ Proper use of UI component library

**Ready for Testing**: All components are now ready to be viewed in the browser!

---

## References

- Schema: `packages/db/prisma/schema.prisma`
- Seller Level System: `documentation/project/SELLER_LEVEL_SYSTEM.md`
- Mock Data: `apps/dashboard/src/lib/mock/sellerData.ts`

