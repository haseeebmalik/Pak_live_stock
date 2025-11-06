/*
  Warnings:

  - You are about to drop the column `averageRating60d` on the `SellerMetrics` table. All the data in the column will be lost.
  - You are about to drop the column `lastReportedAt` on the `SellerMetrics` table. All the data in the column will be lost.
  - You are about to drop the column `lifetimeEarnings` on the `SellerMetrics` table. All the data in the column will be lost.
  - You are about to drop the column `lifetimeOrders` on the `SellerMetrics` table. All the data in the column will be lost.
  - You are about to drop the column `ordersCompleted60d` on the `SellerMetrics` table. All the data in the column will be lost.
  - You are about to drop the column `reportedOrdersLast30Days` on the `SellerMetrics` table. All the data in the column will be lost.
  - You are about to drop the `SellerLevelHistory` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "SellerLevelHistory" DROP CONSTRAINT "SellerLevelHistory_userId_fkey";

-- DropIndex
DROP INDEX "SellerMetrics_averageRating60d_ordersCompleted60d_idx";

-- AlterTable
ALTER TABLE "SellerMetrics" DROP COLUMN "averageRating60d",
DROP COLUMN "lastReportedAt",
DROP COLUMN "lifetimeEarnings",
DROP COLUMN "lifetimeOrders",
DROP COLUMN "ordersCompleted60d",
DROP COLUMN "reportedOrdersLast30Days",
ADD COLUMN     "sellerLevel" "SellerLevel";

-- DropTable
DROP TABLE "SellerLevelHistory";
