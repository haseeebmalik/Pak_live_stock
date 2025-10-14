/*
  Warnings:

  - Made the column `location` on table `Farm` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Farm" ADD COLUMN     "locationUpdatedAt" TIMESTAMP(3),
ALTER COLUMN "location" SET NOT NULL;
