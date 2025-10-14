/*
  Warnings:

  - Added the required column `district` to the `Farm` table without a default value. This is not possible if the table is not empty.
  - Added the required column `province` to the `Farm` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tehsil` to the `Farm` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Farm" ADD COLUMN     "district" TEXT NOT NULL,
ADD COLUMN     "province" TEXT NOT NULL,
ADD COLUMN     "tehsil" TEXT NOT NULL;
