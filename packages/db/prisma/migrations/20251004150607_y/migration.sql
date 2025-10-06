/*
  Warnings:

  - You are about to drop the column `metricsSnapshot` on the `SellerLevelHistory` table. All the data in the column will be lost.
  - You are about to drop the column `completionRate60d` on the `SellerMetrics` table. All the data in the column will be lost.
  - You are about to drop the column `earnings60d` on the `SellerMetrics` table. All the data in the column will be lost.
  - You are about to drop the column `lastCalculatedAt` on the `SellerMetrics` table. All the data in the column will be lost.
  - You are about to drop the column `lastEvaluatedAt` on the `SellerMetrics` table. All the data in the column will be lost.
  - You are about to drop the column `lifetimeRating` on the `SellerMetrics` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `SellerMetrics` table. All the data in the column will be lost.
  - You are about to drop the column `sellerLevelUpdatedAt` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `sellerSince` on the `User` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "SellerMetrics_lastCalculatedAt_idx";

-- AlterTable
ALTER TABLE "SellerLevelHistory" DROP COLUMN "metricsSnapshot";

-- AlterTable
ALTER TABLE "SellerMetrics" DROP COLUMN "completionRate60d",
DROP COLUMN "earnings60d",
DROP COLUMN "lastCalculatedAt",
DROP COLUMN "lastEvaluatedAt",
DROP COLUMN "lifetimeRating",
DROP COLUMN "updatedAt",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "sellerLevelUpdatedAt",
DROP COLUMN "sellerSince";
