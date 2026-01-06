/*
  Warnings:

  - A unique constraint covering the columns `[safepayTracker]` on the table `CommissionPaymentTransactions` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[safepayOrderId]` on the table `CommissionPaymentTransactions` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[transactionId]` on the table `CommissionPaymentTransactions` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
ALTER TYPE "PaymentMethod" ADD VALUE 'SAFEPAY';

-- AlterTable
ALTER TABLE "CommissionPaymentTransactions" ADD COLUMN     "checkoutUrl" TEXT,
ADD COLUMN     "ipAddress" TEXT,
ADD COLUMN     "refundReason" TEXT,
ADD COLUMN     "refundTransactionId" TEXT,
ADD COLUMN     "refundedAt" TIMESTAMP(3),
ADD COLUMN     "safepayOrderId" TEXT,
ADD COLUMN     "safepayToken" TEXT,
ADD COLUMN     "safepayTracker" TEXT,
ADD COLUMN     "userAgent" TEXT,
ADD COLUMN     "webhookData" JSONB,
ADD COLUMN     "webhookReceived" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE UNIQUE INDEX "CommissionPaymentTransactions_safepayTracker_key" ON "CommissionPaymentTransactions"("safepayTracker");

-- CreateIndex
CREATE UNIQUE INDEX "CommissionPaymentTransactions_safepayOrderId_key" ON "CommissionPaymentTransactions"("safepayOrderId");

-- CreateIndex
CREATE UNIQUE INDEX "CommissionPaymentTransactions_transactionId_key" ON "CommissionPaymentTransactions"("transactionId");

-- CreateIndex
CREATE INDEX "CommissionPaymentTransactions_safepayTracker_idx" ON "CommissionPaymentTransactions"("safepayTracker");

-- CreateIndex
CREATE INDEX "CommissionPaymentTransactions_transactionId_idx" ON "CommissionPaymentTransactions"("transactionId");
