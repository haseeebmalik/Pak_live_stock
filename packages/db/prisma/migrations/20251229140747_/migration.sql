-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "fakeBuyerName" TEXT,
ADD COLUMN     "isAdminCreated" BOOLEAN NOT NULL DEFAULT false;
