/*
  Warnings:

  - You are about to drop the column `totalCompletedContracts` on the `Farm` table. All the data in the column will be lost.
  - You are about to drop the column `totalCompletedOrders` on the `Farm` table. All the data in the column will be lost.
  - You are about to drop the column `totalRevenue` on the `Farm` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Farm" DROP COLUMN "totalCompletedContracts",
DROP COLUMN "totalCompletedOrders",
DROP COLUMN "totalRevenue";
