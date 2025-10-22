/*
  Warnings:

  - You are about to drop the column `deliveryTimeSlot` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `deliveryTimeSlot` on the `Order` table. All the data in the column will be lost.
  - Added the required column `deliveryTimeSlotEnd` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `deliveryTimeSlotStart` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `deliveryTimeSlotEnd` to the `Order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `deliveryTimeSlotStart` to the `Order` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Contract" DROP COLUMN "deliveryTimeSlot",
ADD COLUMN     "deliveryTimeSlotEnd" TEXT NOT NULL,
ADD COLUMN     "deliveryTimeSlotStart" TEXT NOT NULL,
ALTER COLUMN "quantity" SET DATA TYPE TEXT,
ALTER COLUMN "deliveryAddress" SET DATA TYPE TEXT,
ALTER COLUMN "sellerLocation" SET DATA TYPE TEXT,
ALTER COLUMN "weightRangeInKgPerUnit" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "Order" DROP COLUMN "deliveryTimeSlot",
ADD COLUMN     "deliveryTimeSlotEnd" TEXT NOT NULL,
ADD COLUMN     "deliveryTimeSlotStart" TEXT NOT NULL,
ALTER COLUMN "quantity" SET DATA TYPE TEXT,
ALTER COLUMN "deliveryAddress" SET DATA TYPE TEXT,
ALTER COLUMN "sellerLocation" SET DATA TYPE TEXT,
ALTER COLUMN "weightRangeInKgPerUnit" SET DATA TYPE TEXT;
