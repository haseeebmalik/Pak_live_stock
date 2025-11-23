/*
  Warnings:

  - The values [PENDING,PROCESSING,COMPLETED,FAILED] on the enum `PaymentStatus` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `amount` on the `Payment` table. All the data in the column will be lost.
  - You are about to drop the column `paymentMethod` on the `Payment` table. All the data in the column will be lost.
  - You are about to drop the column `processedAt` on the `Payment` table. All the data in the column will be lost.
  - You are about to drop the column `transactionId` on the `Payment` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[refKey]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `sellerId` to the `Payment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Payment` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "CommissionPaymentStatus" AS ENUM ('ACTIVE', 'PROCESSING', 'COMPLETED', 'FAILED', 'OVERDUE', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ReferralType" AS ENUM ('SELLER', 'BUYER');

-- CreateEnum
CREATE TYPE "ReferralEarningStatus" AS ENUM ('EARNED', 'PROCESSED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ReferralWithdrawalStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('EASYPAISA', 'JAZZCASH', 'QR_CODE');

-- AlterEnum
BEGIN;
CREATE TYPE "PaymentStatus_new" AS ENUM ('NOT_PAYABLE', 'PAYABLE', 'PAID', 'REFUNDED');
ALTER TABLE "public"."Payment" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Payment" ALTER COLUMN "status" TYPE "PaymentStatus_new" USING ("status"::text::"PaymentStatus_new");
ALTER TYPE "PaymentStatus" RENAME TO "PaymentStatus_old";
ALTER TYPE "PaymentStatus_new" RENAME TO "PaymentStatus";
DROP TYPE "public"."PaymentStatus_old";
ALTER TABLE "Payment" ALTER COLUMN "status" SET DEFAULT 'NOT_PAYABLE';
COMMIT;

-- AlterTable
ALTER TABLE "Payment" DROP COLUMN "amount",
DROP COLUMN "paymentMethod",
DROP COLUMN "processedAt",
DROP COLUMN "transactionId",
ADD COLUMN     "commissionPaymentId" TEXT,
ADD COLUMN     "cycleId" TEXT,
ADD COLUMN     "paidAt" TIMESTAMP(3),
ADD COLUMN     "sellerId" TEXT NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "commission" SET DEFAULT 499,
ALTER COLUMN "status" SET DEFAULT 'NOT_PAYABLE';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "parentRefKey" TEXT,
ADD COLUMN     "refKey" TEXT;

-- CreateTable
CREATE TABLE "CommissionPaymentCycle" (
    "id" TEXT NOT NULL,
    "sellerId" TEXT NOT NULL,
    "payableAmount" DECIMAL(18,2) NOT NULL DEFAULT 2000,
    "status" "CommissionPaymentStatus" NOT NULL DEFAULT 'ACTIVE',
    "dueDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommissionPaymentCycle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommissionPayment" (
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

    CONSTRAINT "CommissionPayment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Referral" (
    "id" TEXT NOT NULL,
    "referrerId" TEXT NOT NULL,
    "refereeId" TEXT NOT NULL,
    "referralType" "ReferralType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Referral_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReferralEarning" (
    "id" TEXT NOT NULL,
    "referrerId" TEXT NOT NULL,
    "referralId" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "referralType" "ReferralType" NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "status" "ReferralEarningStatus" NOT NULL DEFAULT 'EARNED',
    "earnedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "withdrawalId" TEXT,

    CONSTRAINT "ReferralEarning_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReferralWithdrawal" (
    "id" TEXT NOT NULL,
    "referrerId" TEXT NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "status" "ReferralWithdrawalStatus" NOT NULL DEFAULT 'PENDING',
    "paymentMethod" "PaymentMethod" NOT NULL,
    "accountNumber" TEXT,
    "accountName" TEXT,
    "qrCodeUrl" TEXT,
    "transactionId" TEXT,
    "failureReason" TEXT,
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReferralWithdrawal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CommissionPaymentCycle_sellerId_status_idx" ON "CommissionPaymentCycle"("sellerId", "status");

-- CreateIndex
CREATE INDEX "CommissionPaymentCycle_status_dueDate_idx" ON "CommissionPaymentCycle"("status", "dueDate");

-- CreateIndex
CREATE INDEX "CommissionPaymentCycle_dueDate_idx" ON "CommissionPaymentCycle"("dueDate");

-- CreateIndex
CREATE INDEX "CommissionPaymentCycle_sellerId_status_dueDate_idx" ON "CommissionPaymentCycle"("sellerId", "status", "dueDate");

-- CreateIndex
CREATE UNIQUE INDEX "CommissionPaymentCycle_sellerId_status_key" ON "CommissionPaymentCycle"("sellerId", "status");

-- CreateIndex
CREATE INDEX "CommissionPayment_sellerId_status_idx" ON "CommissionPayment"("sellerId", "status");

-- CreateIndex
CREATE INDEX "CommissionPayment_paymentMethod_idx" ON "CommissionPayment"("paymentMethod");

-- CreateIndex
CREATE INDEX "CommissionPayment_cycleId_status_idx" ON "CommissionPayment"("cycleId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Referral_refereeId_key" ON "Referral"("refereeId");

-- CreateIndex
CREATE INDEX "Referral_referrerId_referralType_idx" ON "Referral"("referrerId", "referralType");

-- CreateIndex
CREATE INDEX "Referral_refereeId_idx" ON "Referral"("refereeId");

-- CreateIndex
CREATE INDEX "Referral_createdAt_idx" ON "Referral"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Referral_referrerId_refereeId_key" ON "Referral"("referrerId", "refereeId");

-- CreateIndex
CREATE INDEX "ReferralEarning_referrerId_status_idx" ON "ReferralEarning"("referrerId", "status");

-- CreateIndex
CREATE INDEX "ReferralEarning_referralId_idx" ON "ReferralEarning"("referralId");

-- CreateIndex
CREATE INDEX "ReferralEarning_orderId_idx" ON "ReferralEarning"("orderId");

-- CreateIndex
CREATE INDEX "ReferralEarning_status_createdAt_idx" ON "ReferralEarning"("status", "createdAt");

-- CreateIndex
CREATE INDEX "ReferralEarning_earnedAt_idx" ON "ReferralEarning"("earnedAt");

-- CreateIndex
CREATE INDEX "ReferralEarning_referrerId_status_earnedAt_idx" ON "ReferralEarning"("referrerId", "status", "earnedAt");

-- CreateIndex
CREATE INDEX "ReferralEarning_withdrawalId_idx" ON "ReferralEarning"("withdrawalId");

-- CreateIndex
CREATE UNIQUE INDEX "ReferralEarning_orderId_referrerId_referralType_key" ON "ReferralEarning"("orderId", "referrerId", "referralType");

-- CreateIndex
CREATE INDEX "ReferralWithdrawal_referrerId_status_idx" ON "ReferralWithdrawal"("referrerId", "status");

-- CreateIndex
CREATE INDEX "ReferralWithdrawal_status_requestedAt_idx" ON "ReferralWithdrawal"("status", "requestedAt");

-- CreateIndex
CREATE INDEX "ReferralWithdrawal_paymentMethod_idx" ON "ReferralWithdrawal"("paymentMethod");

-- CreateIndex
CREATE INDEX "Payment_orderId_status_idx" ON "Payment"("orderId", "status");

-- CreateIndex
CREATE INDEX "Payment_sellerId_status_idx" ON "Payment"("sellerId", "status");

-- CreateIndex
CREATE INDEX "Payment_sellerId_status_cycleId_idx" ON "Payment"("sellerId", "status", "cycleId");

-- CreateIndex
CREATE INDEX "Payment_cycleId_status_idx" ON "Payment"("cycleId", "status");

-- CreateIndex
CREATE INDEX "Payment_commissionPaymentId_idx" ON "Payment"("commissionPaymentId");

-- CreateIndex
CREATE INDEX "Payment_status_idx" ON "Payment"("status");

-- CreateIndex
CREATE UNIQUE INDEX "User_refKey_key" ON "User"("refKey");

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES "CommissionPaymentCycle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_commissionPaymentId_fkey" FOREIGN KEY ("commissionPaymentId") REFERENCES "CommissionPayment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommissionPaymentCycle" ADD CONSTRAINT "CommissionPaymentCycle_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommissionPayment" ADD CONSTRAINT "CommissionPayment_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommissionPayment" ADD CONSTRAINT "CommissionPayment_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES "CommissionPaymentCycle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Referral" ADD CONSTRAINT "Referral_referrerId_fkey" FOREIGN KEY ("referrerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Referral" ADD CONSTRAINT "Referral_refereeId_fkey" FOREIGN KEY ("refereeId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralEarning" ADD CONSTRAINT "ReferralEarning_referrerId_fkey" FOREIGN KEY ("referrerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralEarning" ADD CONSTRAINT "ReferralEarning_referralId_fkey" FOREIGN KEY ("referralId") REFERENCES "Referral"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralEarning" ADD CONSTRAINT "ReferralEarning_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralEarning" ADD CONSTRAINT "ReferralEarning_withdrawalId_fkey" FOREIGN KEY ("withdrawalId") REFERENCES "ReferralWithdrawal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralWithdrawal" ADD CONSTRAINT "ReferralWithdrawal_referrerId_fkey" FOREIGN KEY ("referrerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
