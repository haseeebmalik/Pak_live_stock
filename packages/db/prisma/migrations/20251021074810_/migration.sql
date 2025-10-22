/*
  Warnings:

  - You are about to drop the column `eggSubtype` on the `Order` table. All the data in the column will be lost.
  - Made the column `buyerPhone` on table `Order` required. This step will fail if there are existing NULL values in that column.
  - Made the column `deliveryDistrict` on table `Order` required. This step will fail if there are existing NULL values in that column.
  - Made the column `deliveryProvince` on table `Order` required. This step will fail if there are existing NULL values in that column.
  - Made the column `deliveryTehsil` on table `Order` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Order" DROP COLUMN "eggSubtype",
ALTER COLUMN "buyerPhone" SET NOT NULL,
ALTER COLUMN "deliveryDistrict" SET NOT NULL,
ALTER COLUMN "deliveryProvince" SET NOT NULL,
ALTER COLUMN "deliveryTehsil" SET NOT NULL;
