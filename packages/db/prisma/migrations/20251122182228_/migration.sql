/*
  Warnings:

  - You are about to drop the `CommissionPayment` table. If the table is not empty, all the data it contains will be lost.
  - Made the column `refKey` on table `User` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "CommissionPayment" DROP CONSTRAINT "CommissionPayment_cycleId_fkey";

-- DropForeignKey
ALTER TABLE "CommissionPayment" DROP CONSTRAINT "CommissionPayment_sellerId_fkey";

-- DropForeignKey
ALTER TABLE "Payment" DROP CONSTRAINT "Payment_commissionPaymentId_fkey";

-- AlterTable
ALTER TABLE "Payment" ALTER COLUMN "commission" SET DEFAULT 498;

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "refKey" SET NOT NULL;

-- DropTable
DROP TABLE "CommissionPayment";

-- CreateTable
CREATE TABLE "CommissionPaymentTransactions" (
    "id" TEXT NOT NULL,
    "sellerId" TEXT NOT NULL,
    "cycleId" TEXT NOT NULL,
    "baseAmount" DECIMAL(18,2) NOT NULL DEFAULT 2000,
    "lateFee" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "totalAmount" DECIMAL(18,2) NOT NULL,
    "daysOverdue" INTEGER NOT NULL DEFAULT 0,
    "status" "CommissionPaymentStatus" NOT NULL DEFAULT 'PROCESSING',
    "paymentMethod" "PaymentMethod" NOT NULL,
    "accountNumber" TEXT,
    "accountName" TEXT,
    "qrCodeUrl" TEXT,
    "transactionId" TEXT,
    "failureReason" TEXT,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommissionPaymentTransactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CommissionPaymentTransactions_sellerId_status_idx" ON "CommissionPaymentTransactions"("sellerId", "status");

-- CreateIndex
CREATE INDEX "CommissionPaymentTransactions_paymentMethod_idx" ON "CommissionPaymentTransactions"("paymentMethod");

-- CreateIndex
CREATE INDEX "CommissionPaymentTransactions_cycleId_status_idx" ON "CommissionPaymentTransactions"("cycleId", "status");

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_commissionPaymentId_fkey" FOREIGN KEY ("commissionPaymentId") REFERENCES "CommissionPaymentTransactions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommissionPaymentTransactions" ADD CONSTRAINT "CommissionPaymentTransactions_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommissionPaymentTransactions" ADD CONSTRAINT "CommissionPaymentTransactions_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES "CommissionPaymentCycle"("id") ON DELETE CASCADE ON UPDATE CASCADE;
