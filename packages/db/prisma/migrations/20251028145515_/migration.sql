/*
  Warnings:

  - You are about to drop the column `onTimeDeliveryRate60d` on the `SellerMetrics` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "SellerMetrics" DROP COLUMN "onTimeDeliveryRate60d";

-- CreateIndex
CREATE INDEX "Farm_name_idx" ON "Farm"("name");

-- CreateIndex
CREATE INDEX "Order_buyerId_status_isRecurringOrder_idx" ON "Order"("buyerId", "status", "isRecurringOrder");

-- CreateIndex
CREATE INDEX "Order_createdAt_idx" ON "Order"("createdAt");

-- CreateIndex
CREATE INDEX "Order_status_idx" ON "Order"("status");

-- CreateIndex
CREATE INDEX "Order_deliveryDate_idx" ON "Order"("deliveryDate");

-- CreateIndex
CREATE INDEX "Order_buyerId_createdAt_status_idx" ON "Order"("buyerId", "createdAt", "status");

-- CreateIndex
CREATE INDEX "Order_expiresAt_idx" ON "Order"("expiresAt");

-- CreateIndex
CREATE INDEX "Order_productType_idx" ON "Order"("productType");

-- CreateIndex
CREATE INDEX "Order_buyerId_farmId_idx" ON "Order"("buyerId", "farmId");
