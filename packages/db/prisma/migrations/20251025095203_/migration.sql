-- CreateTable
CREATE TABLE "FarmCapacityUpdate" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "updatedBy" TEXT NOT NULL,
    "previousAvailableSellingCapacity" DECIMAL(18,2),
    "previousAvailableDailyCapacity" DECIMAL(18,2),
    "previousTotalDailyCapacity" DECIMAL(18,2),
    "newAvailableSellingCapacity" DECIMAL(18,2),
    "newAvailableDailyCapacity" DECIMAL(18,2),
    "newTotalDailyCapacity" DECIMAL(18,2),
    "updateReason" TEXT,
    "updateType" TEXT NOT NULL DEFAULT 'MANUAL',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FarmCapacityUpdate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FarmCapacityUpdate_farmId_createdAt_idx" ON "FarmCapacityUpdate"("farmId", "createdAt");

-- CreateIndex
CREATE INDEX "FarmCapacityUpdate_createdAt_idx" ON "FarmCapacityUpdate"("createdAt");

-- AddForeignKey
ALTER TABLE "FarmCapacityUpdate" ADD CONSTRAINT "FarmCapacityUpdate_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FarmCapacityUpdate" ADD CONSTRAINT "FarmCapacityUpdate_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
