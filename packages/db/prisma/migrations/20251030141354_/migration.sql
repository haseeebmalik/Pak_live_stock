-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ActivityType" ADD VALUE 'BID_SUBMITTED';
ALTER TYPE "ActivityType" ADD VALUE 'BID_ACCEPTED';
ALTER TYPE "ActivityType" ADD VALUE 'BID_COUNTERED';

-- CreateIndex
CREATE INDEX "Contract_deliveryProvince_idx" ON "Contract"("deliveryProvince");

-- CreateIndex
CREATE INDEX "Contract_deliveryDistrict_idx" ON "Contract"("deliveryDistrict");

-- CreateIndex
CREATE INDEX "Contract_deliveryProvince_deliveryDistrict_idx" ON "Contract"("deliveryProvince", "deliveryDistrict");

-- CreateIndex
CREATE INDEX "Farm_province_idx" ON "Farm"("province");

-- CreateIndex
CREATE INDEX "Farm_district_idx" ON "Farm"("district");

-- CreateIndex
CREATE INDEX "Farm_province_district_idx" ON "Farm"("province", "district");

-- CreateIndex
CREATE INDEX "Order_deliveryProvince_idx" ON "Order"("deliveryProvince");

-- CreateIndex
CREATE INDEX "Order_deliveryDistrict_idx" ON "Order"("deliveryDistrict");

-- CreateIndex
CREATE INDEX "Order_deliveryProvince_deliveryDistrict_idx" ON "Order"("deliveryProvince", "deliveryDistrict");
