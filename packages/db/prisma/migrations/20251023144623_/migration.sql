/*
  Warnings:

  - Added the required column `buyerPhone` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `deliveryDistrict` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `deliveryProvince` to the `Contract` table without a default value. This is not possible if the table is not empty.
  - Added the required column `deliveryTehsil` to the `Contract` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Contract" ADD COLUMN     "buyerPhone" TEXT NOT NULL,
ADD COLUMN     "deliveryDistrict" TEXT NOT NULL,
ADD COLUMN     "deliveryProvince" TEXT NOT NULL,
ADD COLUMN     "deliveryTehsil" TEXT NOT NULL;
