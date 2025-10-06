/*
  Warnings:

  - You are about to drop the column `rating` on the `Farm` table. All the data in the column will be lost.
  - You are about to drop the column `farmId` on the `Review` table. All the data in the column will be lost.
  - Added the required column `sellerId` to the `Review` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "SellerLevel" AS ENUM ('NEW_SELLER', 'LEVEL_1', 'LEVEL_2', 'TOP_RATED', 'ACE');

-- DropForeignKey
ALTER TABLE "Review" DROP CONSTRAINT "Review_farmId_fkey";

-- AlterTable
ALTER TABLE "Farm" DROP COLUMN "rating";

-- AlterTable
ALTER TABLE "Review" DROP COLUMN "farmId",
ADD COLUMN     "sellerId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "sellerLevel" "SellerLevel" DEFAULT 'NEW_SELLER',
ADD COLUMN     "sellerLevelUpdatedAt" TIMESTAMP(3),
ADD COLUMN     "sellerSince" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "SellerMetrics" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "ordersCompleted60d" INTEGER NOT NULL DEFAULT 0,
    "earnings60d" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "averageRating60d" DECIMAL(3,2) NOT NULL DEFAULT 0,
    "completionRate60d" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "onTimeDeliveryRate60d" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "lifetimeOrders" INTEGER NOT NULL DEFAULT 0,
    "lifetimeEarnings" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "lifetimeRating" DECIMAL(3,2) NOT NULL DEFAULT 0,
    "reportedOrdersLast30Days" INTEGER NOT NULL DEFAULT 0,
    "lastReportedAt" TIMESTAMP(3),
    "lastEvaluatedAt" TIMESTAMP(3),
    "nextEvaluationDate" TIMESTAMP(3),
    "evaluationCycle" INTEGER NOT NULL DEFAULT 1,
    "lastCalculatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SellerMetrics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SellerLevelHistory" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "previousLevel" "SellerLevel",
    "newLevel" "SellerLevel" NOT NULL,
    "reason" TEXT,
    "metricsSnapshot" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SellerLevelHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SellerMetrics_userId_key" ON "SellerMetrics"("userId");

-- CreateIndex
CREATE INDEX "SellerMetrics_averageRating60d_ordersCompleted60d_idx" ON "SellerMetrics"("averageRating60d", "ordersCompleted60d");

-- CreateIndex
CREATE INDEX "SellerMetrics_lastCalculatedAt_idx" ON "SellerMetrics"("lastCalculatedAt");

-- CreateIndex
CREATE INDEX "SellerMetrics_nextEvaluationDate_idx" ON "SellerMetrics"("nextEvaluationDate");

-- CreateIndex
CREATE INDEX "SellerLevelHistory_userId_createdAt_idx" ON "SellerLevelHistory"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "SellerLevelHistory_newLevel_createdAt_idx" ON "SellerLevelHistory"("newLevel", "createdAt");

-- CreateIndex
CREATE INDEX "Review_sellerId_rating_idx" ON "Review"("sellerId", "rating");

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SellerMetrics" ADD CONSTRAINT "SellerMetrics_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SellerLevelHistory" ADD CONSTRAINT "SellerLevelHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
