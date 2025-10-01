# Seller Level System Documentation

## Overview
The seller level system is inspired by Fiverr's proven model, creating accountability and motivation for sellers to maintain high performance standards across all their farms.

## Key Changes

### 1. Review System Update
- **Reviews are now seller-centric** instead of farm-centric
- Sellers are accountable for all their farms
- This ensures consistent quality across a seller's entire portfolio
- A seller's reputation follows them regardless of which farm fulfills the order

### 2. Seller Levels

```
NEW_SELLER → LEVEL_1 → LEVEL_2 → TOP_RATED
```

#### NEW_SELLER (Default)
- **Requirements:** None (automatically assigned to new sellers)
- **Status:** Just starting out on the platform

#### LEVEL_1 (Established Seller)
- **Time Active:** At least 60 days as seller
- **Lifetime Orders (all-time):** ≥ 30 completed
- **Lifetime Earnings (all-time):** ≥ PKR 1000000 
- **60-Day Performance:**
  - Minimum Completed Orders (60d): ≥ 10
  - Average Rating (60d): ≥ 4.7
  
  - On-Time Delivery Rate (60d): ≥ 90%
  
- **Policy:** No reports in last 30 days

#### LEVEL_2 (Experienced Seller)
- **Time Active:** At least 120 days as seller
- **Lifetime Orders (all-time):** ≥ 60 completed
- **Lifetime Earnings (all-time):** ≥ PKR 200,0000 
- **60-Day Performance:**
  - Minimum Completed Orders (60d): ≥ 20
  - Average Rating (60d): ≥ 4.7
  
  - On-Time Delivery Rate (60d): ≥ 90%
 
- **Policy:** No reports in last 30 days

#### TOP_RATED (Elite Seller)
- **Time Active:** At least 180 days as seller
- **Lifetime Orders (all-time):** ≥ 100 completed
- **Lifetime Earnings (all-time):** ≥ PKR 500,00,00 
- **60-Day Performance:**
  - Minimum Completed Orders (60d): ≥ 30
  - Average Rating (60d): ≥ 4.7
  
  - On-Time Delivery Rate (60d): ≥ 90%
 
- **Policy:** No reports in last 30 days


#### Ace (ultra_eliete)
- **Time Active:** At least 360 days as seller
- **Lifetime Orders (all-time):** ≥ 250 completed
- **Lifetime Earnings (all-time):** ≥ PKR 700,00,00 
- **60-Day Performance:**
  - Minimum Completed Orders (60d): ≥ 5 0
  - Average Rating (60d): ≥ 4.7
  
  - On-Time Delivery Rate (60d): ≥ 90%
 
- **Policy:** No reports in last 60 days
## Database Schema

### User Model Additions
```prisma
sellerLevel           SellerLevel @default(NEW_SELLER)
sellerLevelUpdatedAt  DateTime?
sellerSince           DateTime?  // When user first became a seller
```

### SellerMetrics Model
Tracks performance metrics with two time windows:
- **Rolling 60-day window:** For level evaluation
- **Lifetime metrics:** For overall achievement tracking

Key metrics:
- Total orders completed
- Total earnings
- Average rating
- Order completion rate
- On-time delivery rate
- Response rate (for bids/messages)
- Warning count (last 30 days)

### SellerLevelHistory Model
Tracks all level changes with:
- Previous and new level
- Reason for change
- Snapshot of metrics at time of change
- Timestamp

### Farm-Level Analytics (Derived from Existing Data)
Farm-level analytics are calculated from existing relationships:
- **Orders → Farm → Seller:** Track orders per farm to calculate farm performance
- **Reviews → Seller:** Each review is linked to seller, but we can trace back to farm via order
- **Farm Capacity:** Use existing `totalCapacity` and `currentSellingCapacity` from Farm model
- **Earnings per Farm:** Calculate from orders associated with each farm
- **Farm Ratings:** Aggregate reviews for orders from specific farms
- **Performance Comparison:** Compare metrics across seller's farms using existing data

## Level Evaluation Strategy

### 60-Day Evaluation Cycle
Our platform uses a **60-day evaluation cycle** for seller level assessments. Here's how it works:

1. **Evaluation Frequency:** Every 60 days from seller registration
2. **Automatic Assessment:** System evaluates performance based on 60-day rolling metrics
3. **Rolling 60-Day Window:** Metrics calculated from 60-day rolling window
4. **Immediate Level Changes:** Level changes happen immediately based on current performance
5. **Manual Review:** ACE level may require additional admin review
6. **Metrics Tracking:** Metrics updated continuously (daily) but evaluation is every 60 days

### Why 60-Day Evaluation Cycle?
- **Performance Stability:** Gives sellers sufficient time to demonstrate consistent performance
- **Fair Assessment:** 60-day window provides enough data for accurate evaluation
- **Predictable Schedule:** Sellers know exactly when their next evaluation will occur
- **Immediate Feedback:** Level changes reflect current performance without delays
- **Data Quality:** 60-day period ensures sufficient order volume for reliable metrics

## Implementation Guidelines

### Backend Tasks

1. **Daily Metrics Calculation Cron Job**
   ```typescript
   // Run daily at midnight
   - Calculate 60-day rolling metrics for all sellers
   - Update SellerMetrics table
   - Store updated metrics for monthly evaluation
   ```

2. **60-Day Level Evaluation Cron Job**
   ```typescript
   // Run every 60 days for each seller based on their nextEvaluationDate
   - Evaluate sellers whose nextEvaluationDate has arrived
   - Check if sellers meet promotion criteria for next level
   - Check if sellers fall below current level requirements
   - Apply immediate level changes based on current performance
   - Promote eligible sellers (automatic within 24 hours)
   - Flag ACE level candidates for manual review (optional)
   - Create SellerLevelHistory entries for all changes
   - Update nextEvaluationDate to 60 days from now
   - Send notification emails to affected sellers
   ```

3. **Real-time Updates**
   ```typescript
   // On order completion:
   - Update lifetime metrics immediately
   - Trigger metrics recalculation for seller
   
   // On review submission:
   - Update average rating
   - Trigger metrics recalculation for seller
   ```


4. **Farm Analytics Calculation (On-Demand)**
   ```typescript
   // Calculate farm analytics when needed (no separate table)
   - Query orders by farm for 60-day period
   - Calculate farm earnings from order totals
   - Aggregate reviews for orders from specific farms
   - Calculate farm utilization from capacity vs orders
   - Compare performance across seller's farms
   ```

5. **Level Evaluation Logic**
   ```typescript
   function evaluateSellerLevel(sellerMetrics, sellerSince):
     // Check TOP_RATED criteria
     if (meets all TOP_RATED requirements):
       return TOP_RATED
     
     // Check LEVEL_2 criteria
     if (meets all LEVEL_2 requirements):
       return LEVEL_2
     
     // Check LEVEL_1 criteria
     if (meets all LEVEL_1 requirements):
       return LEVEL_1
     
     // Default
     return NEW_SELLER
   ```

### Frontend Display

1. **Seller Profile Badge**
   - Display level badge prominently on seller profile
   - Show progress to next level
   - Display key metrics (rating, orders, etc.)

2. **Search Results**
   - Filter/sort by seller level
   - Show level badge on farm listings

3. **Seller Dashboard**
   - Real-time metrics display
   - Progress indicators for next level
   - Historical level chart
   - Tips for improvement
- **Farm Performance Analytics (Calculated On-Demand):**
  - Individual farm ratings and performance (from Order → Review relationships)
  - Earnings breakdown by farm (from Order totals per farm)
  - Capacity utilization per farm (from Farm capacity vs orders)
  - Performance trends and comparisons (aggregate existing data)
  - Farm-specific improvement suggestions (based on farm performance data)

### Benefits by Level

Consider implementing benefits such as:

**LEVEL_1:**
- Featured in "Established Sellers" section
- 5% reduction in platform commission
- Priority customer support

**LEVEL_2:**
- Featured in "Top Performers" section
- 10% reduction in platform commission
- Dedicated account manager
- Extended contract durations

**TOP_RATED:**
- Featured in "Elite Sellers" section
- 15% reduction in platform commission
- VIP customer support
- Extended payment terms
- Marketing support

**ACE:**
- Featured in "Ultra Elite Sellers" section




- Export partnership opportunities

## Migration Plan

1. **Initialize Seller Data**
   ```sql
   -- Set sellerSince for existing sellers (users with farms)
   UPDATE User
   SET sellerSince = (
     SELECT MIN(createdAt) FROM Farm WHERE ownerId = User.id
   )
   WHERE id IN (SELECT DISTINCT ownerId FROM Farm);
   ```

2. **Calculate Initial Metrics**
   - Run metrics calculation for all existing sellers
   - Use historical order and review data

3. **Initial Level Assignment**
   - Evaluate all sellers based on historical data
   - Assign appropriate levels
   - Create initial SellerLevelHistory entries

4. **Update Reviews**
   ```sql
   -- Migrate existing reviews from farm-based to seller-based
   UPDATE Review r
   SET sellerId = (SELECT ownerId FROM Farm WHERE id = r.farmId);
   ```

5. **Farm Analytics Implementation**
   - No separate table needed - use existing data relationships
   - Create API endpoints to calculate farm metrics on-demand
   - Use existing Order, Review, and Farm models for analytics

## Performance Considerations

- **Index Optimization:** Added indexes on frequently queried fields
- **Cron Job Scheduling:** Run during off-peak hours
- **Batch Processing:** Process sellers in batches to avoid database overload
- **Caching:** Cache seller metrics for fast display

## Monitoring & Analytics

Track:
- Distribution of sellers across levels
- Average time to reach each level
- Demotion rates
- Correlation between level and order success
- Impact on platform revenue
- **Farm Performance Analytics (Derived Data):**
  - Individual farm performance trends (calculated from existing orders/reviews)
  - Farm utilization rates across sellers (from capacity vs order data)
  - Correlation between farm performance and seller level (aggregate analysis)
  - Farm-specific improvement opportunities (based on performance gaps)
  - Revenue distribution across farms per seller (from order totals)

## Future Enhancements

1. **Dynamic Criteria:** Adjust level requirements based on market conditions
2. **Seasonal Badges:** Special recognition for peak season performance
3. **Category Leaders:** Top sellers per product type (chicken, egg, milk)
4. **Mentorship Program:** Top-rated sellers mentor new sellers
5. **Level Benefits Marketplace:** Unlock special features/tools by level
6. **Advanced Farm Analytics (Using Existing Data):**
   - Predictive analytics for farm performance (from historical order patterns)
   - Automated farm optimization suggestions (based on performance gaps)
   - Farm performance benchmarking (compare against similar farms)
   - Seasonal performance analysis (from order/review trends)
   - Farm capacity optimization recommendations (from utilization data)
