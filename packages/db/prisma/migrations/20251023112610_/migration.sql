/*
  Warnings:

  - You are about to drop the column `deliveryAddress` on the `Contract` table. All the data in the column will be lost.
  - You are about to drop the column `deliveryAddress` on the `Order` table. All the data in the column will be lost.
  - Added the required column `deliveryLocation` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `deliveryLocation` to the `Order` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Contract" DROP COLUMN "deliveryAddress",
ADD COLUMN     "deliveryLocation" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Order" DROP COLUMN "deliveryAddress",
ADD COLUMN     "deliveryLocation" TEXT NOT NULL;
