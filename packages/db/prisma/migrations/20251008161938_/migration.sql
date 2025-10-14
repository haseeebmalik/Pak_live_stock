/*
  Warnings:

  - You are about to drop the column `currentCapacity` on the `Farm` table. All the data in the column will be lost.
  - You are about to drop the column `totalCapacityDaily` on the `Farm` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Farm" DROP COLUMN "currentCapacity",
DROP COLUMN "totalCapacityDaily",
ADD COLUMN     "availableDailyCapacity" DECIMAL(18,2) NOT NULL DEFAULT 0,
ADD COLUMN     "availableSellingCapacity" DECIMAL(18,2) NOT NULL DEFAULT 0,
ADD COLUMN     "totalDailyCapacity" DECIMAL(18,2);
