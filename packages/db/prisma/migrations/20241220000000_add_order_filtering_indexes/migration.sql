-- Add indexes for optimized order filtering queries

-- Index for buyer orders with status and recurring order filtering
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_order_buyer_status_recurring" ON "Order" ("buyerId", "status", "isRecurringOrder");

-- Index for order search queries (id, productType, productSubType)
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_order_search_fields" ON "Order" USING gin (to_tsvector('english', "id" || ' ' || "productType" || ' ' || COALESCE("productSubType", '')));

-- Index for order creation date filtering
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_order_created_at" ON "Order" ("createdAt");

-- Index for order status filtering
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_order_status" ON "Order" ("status");

-- Index for farm name filtering (through farm relation)
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_farm_name_search" ON "Farm" USING gin (to_tsvector('english', "name"));

-- Index for order delivery date filtering
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_order_delivery_date" ON "Order" ("deliveryDate");

-- Composite index for buyer orders with date range filtering
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_order_buyer_created_at_status" ON "Order" ("buyerId", "createdAt", "status");

-- Index for order expiration filtering
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_order_expires_at" ON "Order" ("expiresAt") WHERE "expiresAt" IS NOT NULL;

-- Index for order product type filtering
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_order_product_type" ON "Order" ("productType");

-- Composite index for buyer orders with farm filtering
CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_order_buyer_farm" ON "Order" ("buyerId", "farmId") WHERE "farmId" IS NOT NULL;
