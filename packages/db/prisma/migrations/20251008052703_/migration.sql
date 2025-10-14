-- CreateEnum
CREATE TYPE "FarmStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');

-- AlterTable
ALTER TABLE "Farm" ADD COLUMN     "farmStatus" "FarmStatus" NOT NULL DEFAULT 'ACTIVE';
