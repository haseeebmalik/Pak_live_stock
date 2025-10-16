-- CreateEnum
CREATE TYPE "EggSize" AS ENUM ('SMALL', 'MEDIUM', 'LARGE', 'EXTRA_LARGE');

-- AlterTable
ALTER TABLE "Contract" ADD COLUMN     "eggSize" "EggSize",
ADD COLUMN     "productSubType" TEXT;

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "eggSize" "EggSize",
ADD COLUMN     "productSubType" TEXT;
