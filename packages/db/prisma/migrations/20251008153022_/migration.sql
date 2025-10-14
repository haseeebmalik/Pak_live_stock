/*
  Warnings:

  - You are about to drop the column `currentSellingCapacity` on the `Farm` table. All the data in the column will be lost.
  - You are about to drop the column `isVerified` on the `Farm` table. All the data in the column will be lost.
  - You are about to drop the column `totalCapacity` on the `Farm` table. All the data in the column will be lost.
  - You are about to drop the `FarmCapacityUpdate` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `capacityMode` to the `Farm` table without a default value. This is not possible if the table is not empty.
  - Added the required column `capacityUnit` to the `Farm` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "CapacityMode" AS ENUM ('PER_DAY', 'ONE_TIME');

-- CreateEnum
CREATE TYPE "QuantityUnit" AS ENUM ('KG', 'DOZEN', 'LITER');

-- DropForeignKey
ALTER TABLE "FarmCapacityUpdate" DROP CONSTRAINT "FarmCapacityUpdate_farmId_fkey";

-- DropForeignKey
ALTER TABLE "FarmCapacityUpdate" DROP CONSTRAINT "FarmCapacityUpdate_updatedBy_fkey";

-- AlterTable
ALTER TABLE "Farm" DROP COLUMN "currentSellingCapacity",
DROP COLUMN "isVerified",
DROP COLUMN "totalCapacity",
ADD COLUMN     "capacityMode" "CapacityMode" NOT NULL,
ADD COLUMN     "capacityUnit" "QuantityUnit" NOT NULL,
ADD COLUMN     "currentCapacity" DECIMAL(18,2) NOT NULL DEFAULT 0,
ADD COLUMN     "totalCapacityDaily" DECIMAL(18,2);

-- DropTable
DROP TABLE "FarmCapacityUpdate";
