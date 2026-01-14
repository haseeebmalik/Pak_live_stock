-- AlterTable
ALTER TABLE "Order" ALTER COLUMN "noBuyerFee" SET DEFAULT false;

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "freeOrdersRemaining" SET DEFAULT 0;
