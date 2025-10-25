/*
  Warnings:

  - You are about to drop the column `totalOrders` on the `Farm` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Farm" DROP COLUMN "totalOrders",
ADD COLUMN     "lastOrderDate" TIMESTAMP(3),
ADD COLUMN     "totalCompletedContracts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalCompletedOrders" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalRevenue" DECIMAL(18,2),
ALTER COLUMN "location" SET DATA TYPE TEXT;
