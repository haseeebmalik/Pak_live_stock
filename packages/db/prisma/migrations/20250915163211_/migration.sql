-- AlterEnum
ALTER TYPE "ActivityType" ADD VALUE 'ORDER_ARRIVED';

-- AlterTable
ALTER TABLE "BidResponse" ADD COLUMN     "counterOfferAccepted" BOOLEAN NOT NULL DEFAULT false;
