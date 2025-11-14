/*
  Warnings:

  - You are about to drop the column `dropOffMapLink` on the `TransportAssignment` table. All the data in the column will be lost.
  - You are about to drop the column `whatsappLocationLink` on the `TransportAssignment` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "TransportAssignment" DROP COLUMN "dropOffMapLink",
DROP COLUMN "whatsappLocationLink";
