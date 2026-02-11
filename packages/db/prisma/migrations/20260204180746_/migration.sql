-- CreateEnum
CREATE TYPE "PoultryFlockStatus" AS ENUM ('ACTIVE', 'READY_FOR_SALE', 'SOLD_OUT');

-- CreateEnum
CREATE TYPE "PoultryExpenseCategory" AS ENUM ('FEED', 'MEDICINE', 'WOOD', 'LABOUR', 'ELECTRICITY', 'WATER', 'VACCINE', 'TRANSPORT', 'RENT', 'OTHER');

-- CreateEnum
CREATE TYPE "PoultrySaleChannel" AS ENUM ('VITOFARMS', 'OUTSIDE', 'ADJUSTMENT');

-- CreateTable
CREATE TABLE "PoultryFlock" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "placedAt" TIMESTAMP(3) NOT NULL,
    "initialAgeDays" INTEGER NOT NULL DEFAULT 0,
    "initialChickCount" INTEGER NOT NULL,
    "status" "PoultryFlockStatus" NOT NULL DEFAULT 'ACTIVE',
    "readyForSaleAt" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "breed" TEXT,
    "supplier" TEXT,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PoultryFlock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PoultryExpense" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "flockId" TEXT,
    "category" "PoultryExpenseCategory" NOT NULL,
    "customCategory" TEXT,
    "amount" DECIMAL(18,2) NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT,
    "quantity" DECIMAL(18,3),
    "unit" TEXT,
    "vendor" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PoultryExpense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PoultryMortalityEvent" (
    "id" TEXT NOT NULL,
    "flockId" TEXT NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deadCount" INTEGER NOT NULL,
    "cause" TEXT,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PoultryMortalityEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PoultryWeightEntry" (
    "id" TEXT NOT NULL,
    "flockId" TEXT NOT NULL,
    "measuredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "avgWeightKg" DECIMAL(18,3) NOT NULL,
    "sampleCount" INTEGER NOT NULL DEFAULT 1,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PoultryWeightEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PoultrySale" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "flockId" TEXT NOT NULL,
    "channel" "PoultrySaleChannel" NOT NULL,
    "soldAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "soldKg" DECIMAL(18,3),
    "soldBirdCount" INTEGER,
    "totalAmount" DECIMAL(18,2) NOT NULL,
    "remainingKgAfter" DECIMAL(18,3),
    "remainingBirdsAfter" INTEGER,
    "note" TEXT,
    "orderId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PoultrySale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PoultryNote" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "flockId" TEXT,
    "title" TEXT,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PoultryNote_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PoultryFlock_farmId_status_idx" ON "PoultryFlock"("farmId", "status");

-- CreateIndex
CREATE INDEX "PoultryFlock_farmId_placedAt_idx" ON "PoultryFlock"("farmId", "placedAt");

-- CreateIndex
CREATE INDEX "PoultryExpense_farmId_occurredAt_idx" ON "PoultryExpense"("farmId", "occurredAt");

-- CreateIndex
CREATE INDEX "PoultryExpense_flockId_occurredAt_idx" ON "PoultryExpense"("flockId", "occurredAt");

-- CreateIndex
CREATE INDEX "PoultryExpense_farmId_category_occurredAt_idx" ON "PoultryExpense"("farmId", "category", "occurredAt");

-- CreateIndex
CREATE INDEX "PoultryMortalityEvent_flockId_occurredAt_idx" ON "PoultryMortalityEvent"("flockId", "occurredAt");

-- CreateIndex
CREATE INDEX "PoultryWeightEntry_flockId_measuredAt_idx" ON "PoultryWeightEntry"("flockId", "measuredAt");

-- CreateIndex
CREATE INDEX "PoultrySale_farmId_soldAt_idx" ON "PoultrySale"("farmId", "soldAt");

-- CreateIndex
CREATE INDEX "PoultrySale_flockId_soldAt_idx" ON "PoultrySale"("flockId", "soldAt");

-- CreateIndex
CREATE INDEX "PoultrySale_orderId_idx" ON "PoultrySale"("orderId");

-- CreateIndex
CREATE INDEX "PoultrySale_farmId_channel_soldAt_idx" ON "PoultrySale"("farmId", "channel", "soldAt");

-- CreateIndex
CREATE INDEX "PoultryNote_farmId_createdAt_idx" ON "PoultryNote"("farmId", "createdAt");

-- CreateIndex
CREATE INDEX "PoultryNote_flockId_createdAt_idx" ON "PoultryNote"("flockId", "createdAt");

-- AddForeignKey
ALTER TABLE "PoultryFlock" ADD CONSTRAINT "PoultryFlock_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PoultryExpense" ADD CONSTRAINT "PoultryExpense_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PoultryExpense" ADD CONSTRAINT "PoultryExpense_flockId_fkey" FOREIGN KEY ("flockId") REFERENCES "PoultryFlock"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PoultryMortalityEvent" ADD CONSTRAINT "PoultryMortalityEvent_flockId_fkey" FOREIGN KEY ("flockId") REFERENCES "PoultryFlock"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PoultryWeightEntry" ADD CONSTRAINT "PoultryWeightEntry_flockId_fkey" FOREIGN KEY ("flockId") REFERENCES "PoultryFlock"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PoultrySale" ADD CONSTRAINT "PoultrySale_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PoultrySale" ADD CONSTRAINT "PoultrySale_flockId_fkey" FOREIGN KEY ("flockId") REFERENCES "PoultryFlock"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PoultrySale" ADD CONSTRAINT "PoultrySale_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PoultryNote" ADD CONSTRAINT "PoultryNote_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PoultryNote" ADD CONSTRAINT "PoultryNote_flockId_fkey" FOREIGN KEY ("flockId") REFERENCES "PoultryFlock"("id") ON DELETE CASCADE ON UPDATE CASCADE;
