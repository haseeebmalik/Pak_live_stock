/*
  Warnings:

  - The values [ORDER_PENDING,ORDER_EXPIRED,ORDER_SCHEDULED,BID_SUBMITTED,BID_ACCEPTED,BID_REJECTED,BID_COUNTERED,BID_WITHDRAWN,BID_EXPIRED,CONTRACT_BID_SUBMITTED,CONTRACT_BID_ACCEPTED,CONTRACT_BID_REJECTED,CONTRACT_BID_COUNTERED,CONTRACT_BID_WITHDRAWN,CONTRACT_BID_EXPIRED,CONTRACT_PENDING,CONTRACT_ACTIVE,CONTRACT_EXPIRED,CONTRACT_ENDED,CONTRACT_EXTENSION_REQUEST_WITHDRAWN,CONTRACT_EXTENSION_REQUEST_EXPIRED] on the enum `ActivityType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `fuelContributionRequest` on the `Bid` table. All the data in the column will be lost.
  - You are about to drop the column `proposedDeliveryDate` on the `Bid` table. All the data in the column will be lost.
  - You are about to drop the column `counterFuelContribution` on the `BidResponse` table. All the data in the column will be lost.
  - You are about to drop the column `includeHolidays` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `includeWeekends` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `lastOrderGeneratedAt` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `marketRateReference` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `fuelContributionRequest` on the `ContractBid` table. All the data in the column will be lost.
  - You are about to drop the column `proposedStartDate` on the `ContractBid` table. All the data in the column will be lost.
  - You are about to drop the column `counterFuelContribution` on the `ContractBidResponse` table. All the data in the column will be lost.
  - You are about to drop the column `counterStartDate` on the `ContractBidResponse` table. All the data in the column will be lost.
  - You are about to drop the column `marketRateReference` on the `Order` table. All the data in the column will be lost.
  - You are about to drop the `PriceHistory` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[orderId,reportedById,reportedAgainstId]` on the table `OrderReport` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `reportType` to the `OrderReport` table without a default value. This is not possible if the table is not empty.
  - Added the required column `reportedAgainstId` to the `OrderReport` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ReportCategory" AS ENUM ('QUALITY_ISSUE', 'DELIVERY_ISSUE', 'QUANTITY_ISSUE', 'PRICING_DISPUTE', 'COMMUNICATION', 'UNPROFESSIONAL', 'FRAUD_CONCERN', 'POLICY_VIOLATION', 'PAYMENT_ISSUE', 'FALSE_CLAIMS', 'HARASSMENT', 'NON_DELIVERY', 'MISREPRESENTATION', 'CONTRACT_BREACH', 'OTHER');

-- CreateEnum
CREATE TYPE "ReportType" AS ENUM ('BUYER_REPORTS_SELLER', 'SELLER_REPORTS_BUYER', 'MUTUAL_DISPUTE');

-- AlterEnum
BEGIN;
CREATE TYPE "ActivityType_new" AS ENUM ('ORDER_CANCELLED', 'ORDER_CONFIRMED', 'ORDER_DISPATCHED', 'ORDER_ARRIVED', 'ORDER_DELIVERED', 'CONTRACT_CONFIRMED', 'CONTRACT_PAUSED', 'CONTRACT_CANCELLED', 'CONTRACT_TERMINATED', 'CONTRACT_EXTENSION_REQUESTED', 'CONTRACT_EXTENSION_ACCEPTED', 'CONTRACT_EXTENSION_REJECTED');
ALTER TABLE "Activity" ALTER COLUMN "activityType" TYPE "ActivityType_new" USING ("activityType"::text::"ActivityType_new");
ALTER TYPE "ActivityType" RENAME TO "ActivityType_old";
ALTER TYPE "ActivityType_new" RENAME TO "ActivityType";
DROP TYPE "ActivityType_old";
COMMIT;

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ReportStatus" ADD VALUE 'ACKNOWLEDGED';
ALTER TYPE "ReportStatus" ADD VALUE 'PENDING_INFO';
ALTER TYPE "ReportStatus" ADD VALUE 'ESCALATED';
ALTER TYPE "ReportStatus" ADD VALUE 'CLOSED';
ALTER TYPE "ReportStatus" ADD VALUE 'REOPENED';
ALTER TYPE "ReportStatus" ADD VALUE 'ON_HOLD';

-- AlterTable
ALTER TABLE "Bid" DROP COLUMN "fuelContributionRequest",
DROP COLUMN "proposedDeliveryDate";

-- AlterTable
ALTER TABLE "BidResponse" DROP COLUMN "counterFuelContribution";

-- AlterTable
ALTER TABLE "Contract" DROP COLUMN "includeHolidays",
DROP COLUMN "includeWeekends",
DROP COLUMN "lastOrderGeneratedAt",
DROP COLUMN "marketRateReference";

-- AlterTable
ALTER TABLE "ContractBid" DROP COLUMN "fuelContributionRequest",
DROP COLUMN "proposedStartDate";

-- AlterTable
ALTER TABLE "ContractBidResponse" DROP COLUMN "counterFuelContribution",
DROP COLUMN "counterStartDate";

-- AlterTable
ALTER TABLE "Order" DROP COLUMN "marketRateReference",
ADD COLUMN     "autoConfirm" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "autoConfirmAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "OrderReport" ADD COLUMN     "additionalInfo" TEXT,
ADD COLUMN     "assignedToId" TEXT,
ADD COLUMN     "category" "ReportCategory" NOT NULL DEFAULT 'OTHER',
ADD COLUMN     "customerNote" TEXT,
ADD COLUMN     "reportType" "ReportType" NOT NULL,
ADD COLUMN     "reportedAgainstId" TEXT NOT NULL,
ADD COLUMN     "resolutionNote" TEXT;

-- DropTable
DROP TABLE "PriceHistory";

-- CreateTable
CREATE TABLE "OrderReportStatusHistory" (
    "id" TEXT NOT NULL,
    "orderReportId" TEXT NOT NULL,
    "changedById" TEXT NOT NULL,
    "fromStatus" "ReportStatus",
    "toStatus" "ReportStatus" NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrderReportStatusHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "OrderReportStatusHistory_orderReportId_createdAt_idx" ON "OrderReportStatusHistory"("orderReportId", "createdAt");

-- CreateIndex
CREATE INDEX "OrderReport_reportType_status_idx" ON "OrderReport"("reportType", "status");

-- CreateIndex
CREATE INDEX "OrderReport_category_createdAt_idx" ON "OrderReport"("category", "createdAt");

-- CreateIndex
CREATE INDEX "OrderReport_orderId_status_idx" ON "OrderReport"("orderId", "status");

-- CreateIndex
CREATE INDEX "OrderReport_reportedById_status_idx" ON "OrderReport"("reportedById", "status");

-- CreateIndex
CREATE INDEX "OrderReport_reportedAgainstId_status_idx" ON "OrderReport"("reportedAgainstId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "OrderReport_orderId_reportedById_reportedAgainstId_key" ON "OrderReport"("orderId", "reportedById", "reportedAgainstId");

-- AddForeignKey
ALTER TABLE "OrderReport" ADD CONSTRAINT "OrderReport_reportedAgainstId_fkey" FOREIGN KEY ("reportedAgainstId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderReport" ADD CONSTRAINT "OrderReport_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderReportStatusHistory" ADD CONSTRAINT "OrderReportStatusHistory_orderReportId_fkey" FOREIGN KEY ("orderReportId") REFERENCES "OrderReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderReportStatusHistory" ADD CONSTRAINT "OrderReportStatusHistory_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
