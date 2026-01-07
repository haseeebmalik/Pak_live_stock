/*
  Warnings:

  - The values [SAFEPAY] on the enum `PaymentMethod` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `checkoutUrl` on the `CommissionPaymentTransactions` table. All the data in the column will be lost.
  - You are about to drop the column `ipAddress` on the `CommissionPaymentTransactions` table. All the data in the column will be lost.
  - You are about to drop the column `safepayOrderId` on the `CommissionPaymentTransactions` table. All the data in the column will be lost.
  - You are about to drop the column `safepayToken` on the `CommissionPaymentTransactions` table. All the data in the column will be lost.
  - You are about to drop the column `safepayTracker` on the `CommissionPaymentTransactions` table. All the data in the column will be lost.
  - You are about to drop the column `userAgent` on the `CommissionPaymentTransactions` table. All the data in the column will be lost.
  - You are about to drop the column `webhookData` on the `CommissionPaymentTransactions` table. All the data in the column will be lost.
  - You are about to drop the column `webhookReceived` on the `CommissionPaymentTransactions` table. All the data in the column will be lost.
  - You are about to drop the column `safepayCustomerId` on the `User` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "PaymentMethod_new" AS ENUM ('EASYPAISA', 'JAZZCASH', 'QR_CODE');
ALTER TABLE "CommissionPaymentTransactions" ALTER COLUMN "paymentMethod" TYPE "PaymentMethod_new" USING ("paymentMethod"::text::"PaymentMethod_new");
ALTER TABLE "ReferralWithdrawal" ALTER COLUMN "paymentMethod" TYPE "PaymentMethod_new" USING ("paymentMethod"::text::"PaymentMethod_new");
ALTER TYPE "PaymentMethod" RENAME TO "PaymentMethod_old";
ALTER TYPE "PaymentMethod_new" RENAME TO "PaymentMethod";
DROP TYPE "PaymentMethod_old";
COMMIT;

-- DropIndex
DROP INDEX "CommissionPaymentTransactions_safepayOrderId_key";

-- DropIndex
DROP INDEX "CommissionPaymentTransactions_safepayTracker_idx";

-- DropIndex
DROP INDEX "CommissionPaymentTransactions_safepayTracker_key";

-- DropIndex
DROP INDEX "User_safepayCustomerId_key";

-- AlterTable
ALTER TABLE "CommissionPaymentTransactions" DROP COLUMN "checkoutUrl",
DROP COLUMN "ipAddress",
DROP COLUMN "safepayOrderId",
DROP COLUMN "safepayToken",
DROP COLUMN "safepayTracker",
DROP COLUMN "userAgent",
DROP COLUMN "webhookData",
DROP COLUMN "webhookReceived";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "safepayCustomerId";
