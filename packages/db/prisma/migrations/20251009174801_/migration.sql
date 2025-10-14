-- AlterTable
ALTER TABLE "Contract" ADD COLUMN     "sellerDistrict" TEXT,
ADD COLUMN     "sellerLocation" JSONB,
ADD COLUMN     "sellerPhone" TEXT,
ADD COLUMN     "sellerProvince" TEXT,
ADD COLUMN     "sellerTehsil" TEXT;

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "sellerDistrict" TEXT,
ADD COLUMN     "sellerLocation" JSONB,
ADD COLUMN     "sellerPhone" TEXT,
ADD COLUMN     "sellerProvince" TEXT,
ADD COLUMN     "sellerTehsil" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "phone" TEXT;
