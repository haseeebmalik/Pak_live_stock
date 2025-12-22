-- AlterTable
ALTER TABLE "CommissionPaymentCycle" ADD COLUMN     "isNotified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "notifiedDate" TIMESTAMP(3);
