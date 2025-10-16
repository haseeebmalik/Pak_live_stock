-- AlterTable
ALTER TABLE "Contract" ADD COLUMN     "weightRangeInKgPerUnit" JSONB;

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "weightRangeInKgPerUnit" JSONB;
