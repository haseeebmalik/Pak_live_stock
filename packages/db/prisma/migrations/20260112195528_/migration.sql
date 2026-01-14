-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "noBuyerFee" BOOLEAN;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "freeOrdersRemaining" INTEGER;
