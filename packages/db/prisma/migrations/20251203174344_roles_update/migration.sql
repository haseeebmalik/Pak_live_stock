-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Role" ADD VALUE 'SUB_ADMIN';
ALTER TYPE "Role" ADD VALUE 'CUSTOMER_SUPPORT_AGENT';
ALTER TYPE "Role" ADD VALUE 'CUSTOMER_SUPPORT_MANAGER';
ALTER TYPE "Role" ADD VALUE 'SUPER_ADMIN';

-- AlterTable
ALTER TABLE "CustomerSupport" ADD COLUMN     "assignedAt" TIMESTAMP(3),
ADD COLUMN     "statusUpdatedAt" TIMESTAMP(3);
