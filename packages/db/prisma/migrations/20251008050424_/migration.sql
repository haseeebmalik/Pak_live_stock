-- AlterTable
ALTER TABLE "BidResponse" ADD COLUMN     "counterOfferAcceptedAt" TIMESTAMP(3),
ADD COLUMN     "counterOfferRejected" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "counterOfferRejectedAt" TIMESTAMP(3);
