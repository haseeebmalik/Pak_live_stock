/*
  Warnings:

  - A unique constraint covering the columns `[phone]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[refKey]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - The required column `refKey` was added to the `User` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.

*/
-- CreateEnum (with existence check)
DO $$ BEGIN
    CREATE TYPE "SellerLevel" AS ENUM ('NEW_SELLER', 'LEVEL_1', 'LEVEL_2', 'TOP_RATED', 'ACE');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- CreateEnum
CREATE TYPE "FarmType" AS ENUM ('CHICKEN', 'EGG', 'MILK');

-- CreateEnum
CREATE TYPE "FarmStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "CapacityMode" AS ENUM ('PER_DAY', 'ONE_TIME');

-- CreateEnum
CREATE TYPE "QuantityUnit" AS ENUM ('KG', 'DOZEN', 'LITER');

-- CreateEnum
CREATE TYPE "EggSize" AS ENUM ('SMALL', 'MEDIUM', 'LARGE', 'EXTRA_LARGE');

-- CreateEnum
CREATE TYPE "EggCategory" AS ENUM ('TABLE_EGGS', 'HATCHING_EGGS');

-- CreateEnum
CREATE TYPE "EggSubtype" AS ENUM ('DESI', 'POULTRY_LAYER', 'GOLDEN', 'FERTILE_LAYER_EGG', 'FERTILE_BROILER_EGG');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('ORDER_PENDING', 'ORDER_CANCELLED', 'ORDER_CONFIRMED', 'ORDER_DISPATCHED', 'ORDER_ARRIVED', 'ORDER_DELIVERED', 'ORDER_EXPIRED', 'BUYER_ON_WAY', 'BUYER_ARRIVED', 'ORDER_SCHEDULED');

-- CreateEnum
CREATE TYPE "ReportCategory" AS ENUM ('QUALITY_ISSUE', 'DELIVERY_ISSUE', 'QUANTITY_ISSUE', 'PRICING_DISPUTE', 'COMMUNICATION', 'UNPROFESSIONAL', 'FRAUD_CONCERN', 'POLICY_VIOLATION', 'PAYMENT_ISSUE', 'FALSE_CLAIMS', 'HARASSMENT', 'NON_DELIVERY', 'MISREPRESENTATION', 'CONTRACT_BREACH', 'OTHER');

-- CreateEnum
CREATE TYPE "ReportType" AS ENUM ('BUYER_REPORTS_SELLER', 'SELLER_REPORTS_BUYER', 'MUTUAL_DISPUTE');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('OPEN', 'ACKNOWLEDGED', 'UNDER_REVIEW', 'PENDING_INFO', 'ESCALATED', 'RESOLVED', 'CLOSED', 'REJECTED', 'REOPENED', 'ON_HOLD');

-- CreateEnum
CREATE TYPE "OfferStatus" AS ENUM ('OFFER_PENDING', 'OFFER_ACCEPTED', 'OFFER_REJECTED', 'OFFER_COUNTERED', 'OFFER_WITHDRAWN', 'OFFER_EXPIRED');

-- CreateEnum
CREATE TYPE "OfferAction" AS ENUM ('ACCEPT', 'REJECT', 'COUNTER');

-- CreateEnum
CREATE TYPE "ContractOfferStatus" AS ENUM ('CONTRACT_OFFER_PENDING', 'CONTRACT_OFFER_ACCEPTED', 'CONTRACT_OFFER_REJECTED', 'CONTRACT_OFFER_COUNTERED', 'CONTRACT_OFFER_WITHDRAWN', 'CONTRACT_OFFER_EXPIRED');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('NOT_PAYABLE', 'PAYABLE', 'PAID', 'REFUNDED');

-- CreateEnum
CREATE TYPE "CommissionPaymentStatus" AS ENUM ('ACTIVE', 'PROCESSING', 'COMPLETED', 'FAILED', 'OVERDUE', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ActivityType" AS ENUM ('ORDER_CANCELLED', 'ORDER_CONFIRMED', 'ORDER_DISPATCHED', 'ORDER_ARRIVED', 'ORDER_DELIVERED', 'BUYER_ON_WAY', 'BUYER_ARRIVED', 'OFFER_SUBMITTED', 'OFFER_ACCEPTED', 'OFFER_COUNTERED', 'CONTRACT_CONFIRMED', 'CONTRACT_PAUSED', 'CONTRACT_CANCELLED', 'CONTRACT_TERMINATED', 'CONTRACT_EXTENSION_REQUESTED', 'CONTRACT_EXTENSION_ACCEPTED', 'CONTRACT_EXTENSION_REJECTED');

-- CreateEnum
CREATE TYPE "ActivitySubjectType" AS ENUM ('ORDER', 'CONTRACT');

-- CreateEnum
CREATE TYPE "ContractStatus" AS ENUM ('CONTRACT_PENDING', 'CONTRACT_CONFIRMED', 'CONTRACT_ACTIVE', 'CONTRACT_PAUSED', 'CONTRACT_EXPIRED', 'CONTRACT_CANCELLED', 'CONTRACT_TERMINATED', 'CONTRACT_ENDED');

-- CreateEnum
CREATE TYPE "DeliveryFrequency" AS ENUM ('DAILY', 'EVERY_2_DAYS', 'EVERY_3_DAYS', 'WEEKLY');

-- CreateEnum
CREATE TYPE "ContractExtensionStatus" AS ENUM ('CONTRACT_EXTENSION_REQUEST_WITHDRAWN', 'CONTRACT_EXTENSION_REQUEST_EXPIRED', 'CONTRACT_EXTENSION_REQUESTED', 'CONTRACT_EXTENSION_ACCEPTED', 'CONTRACT_EXTENSION_REJECTED');

-- CreateEnum
CREATE TYPE "SupportTicketStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'ESCALATED');

-- CreateEnum
CREATE TYPE "SupportTicketCategory" AS ENUM ('GENERAL', 'TECHNICAL', 'PAYMENTS', 'PARTNERSHIP');

-- CreateEnum
CREATE TYPE "SupportTicketPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');

-- CreateEnum
CREATE TYPE "ReferralType" AS ENUM ('SELLER', 'BUYER');

-- CreateEnum
CREATE TYPE "ReferralEarningStatus" AS ENUM ('EARNED', 'PROCESSED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ReferralWithdrawalStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('EASYPAISA', 'JAZZCASH', 'QR_CODE');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "countryCode" TEXT DEFAULT '+92',
ADD COLUMN     "parentRefKey" TEXT,
ADD COLUMN     "password" TEXT,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "refKey" TEXT NOT NULL,
ADD COLUMN     "sellerLevel" "SellerLevel";

-- CreateTable
CREATE TABLE "PasswordReset" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "used" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PasswordReset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserRole" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "activatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserRole_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Farm" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "FarmType" NOT NULL,
    "subType" TEXT,
    "location" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "tehsil" TEXT NOT NULL,
    "locationUpdatedAt" TIMESTAMP(3),
    "capacityMode" "CapacityMode" NOT NULL,
    "capacityUnit" "QuantityUnit" NOT NULL,
    "availableSellingCapacity" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "availableDailyCapacity" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "totalDailyCapacity" DECIMAL(18,2),
    "lastOrderDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "ownerPhone" TEXT NOT NULL,
    "farmStatus" "FarmStatus" NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT "Farm_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FarmCapacityUpdate" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "updatedBy" TEXT NOT NULL,
    "previousAvailableSellingCapacity" DECIMAL(18,2),
    "previousAvailableDailyCapacity" DECIMAL(18,2),
    "previousTotalDailyCapacity" DECIMAL(18,2),
    "newAvailableSellingCapacity" DECIMAL(18,2),
    "newAvailableDailyCapacity" DECIMAL(18,2),
    "newTotalDailyCapacity" DECIMAL(18,2),
    "updateReason" TEXT,
    "updateType" TEXT NOT NULL DEFAULT 'MANUAL',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FarmCapacityUpdate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Order" (
    "id" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "farmId" TEXT,
    "contractId" TEXT,
    "productType" "FarmType" NOT NULL,
    "productSubType" TEXT,
    "quantity" TEXT NOT NULL,
    "pricePerUnit" DECIMAL(18,2),
    "weightRangeInKgPerUnit" TEXT,
    "eggSize" "EggSize",
    "eggCategory" "EggCategory",
    "totalAmount" DECIMAL(18,2),
    "status" "OrderStatus" NOT NULL DEFAULT 'ORDER_PENDING',
    "buyerPhone" TEXT NOT NULL,
    "deliveryProvince" TEXT NOT NULL,
    "deliveryDistrict" TEXT NOT NULL,
    "deliveryTehsil" TEXT NOT NULL,
    "deliveryLocation" TEXT NOT NULL,
    "deliveryDate" TIMESTAMP(3) NOT NULL,
    "deliveryTimeSlotStart" TEXT NOT NULL,
    "deliveryTimeSlotEnd" TEXT NOT NULL,
    "hasOwnVehicle" BOOLEAN NOT NULL DEFAULT false,
    "expiresAt" TIMESTAMP(3),
    "isRecurringOrder" BOOLEAN NOT NULL DEFAULT false,
    "contractOrderSeq" INTEGER,
    "autoConfirm" BOOLEAN NOT NULL DEFAULT false,
    "autoConfirmAt" TIMESTAMP(3),
    "sellerProvince" TEXT,
    "sellerDistrict" TEXT,
    "sellerTehsil" TEXT,
    "sellerLocation" TEXT,
    "sellerPhone" TEXT,
    "adminNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrderReport" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "reportedById" TEXT NOT NULL,
    "reportedAgainstId" TEXT NOT NULL,
    "reportType" "ReportType" NOT NULL,
    "reason" TEXT NOT NULL,
    "additionalInfo" TEXT,
    "category" "ReportCategory" NOT NULL DEFAULT 'OTHER',
    "status" "ReportStatus" NOT NULL DEFAULT 'OPEN',
    "assignedToId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolutionNote" TEXT,
    "customerNote" TEXT,

    CONSTRAINT "OrderReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrderReportStatusHistory" (
    "id" TEXT NOT NULL,
    "orderReportId" TEXT NOT NULL,
    "changedById" TEXT NOT NULL,
    "fromStatus" "ReportStatus",
    "toStatus" "ReportStatus" NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrderReportStatusHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContractOffer" (
    "id" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "pricePerUnit" DECIMAL(18,2) NOT NULL,
    "totalContractValue" DECIMAL(18,2) NOT NULL,
    "offersTransport" BOOLEAN NOT NULL DEFAULT false,
    "status" "ContractOfferStatus" NOT NULL DEFAULT 'CONTRACT_OFFER_PENDING',
    "offerAttemptNumber" INTEGER NOT NULL DEFAULT 1,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContractOffer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContractOfferResponse" (
    "id" TEXT NOT NULL,
    "contractOfferId" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "action" "OfferAction" NOT NULL,
    "counterPricePerUnit" DECIMAL(18,2),
    "counterTotalContractValue" DECIMAL(18,2),
    "counterTransportOffer" BOOLEAN,
    "counterOfferAccepted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContractOfferResponse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Offer" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "pricePerUnit" DECIMAL(18,2) NOT NULL,
    "totalAmount" DECIMAL(18,2) NOT NULL,
    "offersTransport" BOOLEAN NOT NULL DEFAULT false,
    "status" "OfferStatus" NOT NULL DEFAULT 'OFFER_PENDING',
    "offerAttemptNumber" INTEGER NOT NULL DEFAULT 1,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Offer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OfferResponse" (
    "id" TEXT NOT NULL,
    "offerId" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "action" "OfferAction" NOT NULL,
    "counterPricePerUnit" DECIMAL(18,2),
    "counterTransportOffer" BOOLEAN,
    "counterOfferAccepted" BOOLEAN NOT NULL DEFAULT false,
    "counterOfferRejected" BOOLEAN NOT NULL DEFAULT false,
    "counterOfferAcceptedAt" TIMESTAMP(3),
    "counterOfferRejectedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OfferResponse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Review" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "sellerId" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "sellerId" TEXT NOT NULL,
    "commission" DECIMAL(18,2) NOT NULL DEFAULT 498,
    "status" "PaymentStatus" NOT NULL DEFAULT 'NOT_PAYABLE',
    "cycleId" TEXT,
    "commissionPaymentId" TEXT,
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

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

-- CreateTable
CREATE TABLE "TransportAssignment" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "driverName" TEXT,
    "driverPhone" TEXT,
    "vehicleNumber" TEXT,
    "driverCode" TEXT,
    "codeGeneratedAt" TIMESTAMP(3),
    "codeExpiresAt" TIMESTAMP(3),
    "isCodeVerified" BOOLEAN NOT NULL DEFAULT false,
    "codeVerifiedAt" TIMESTAMP(3),
    "deviceFingerprint" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TransportAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrderCancellation" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "contractId" TEXT,
    "cancelledByID" TEXT NOT NULL,
    "reasonCategory" TEXT NOT NULL,
    "additionalContext" TEXT,
    "isAutomatic" BOOLEAN NOT NULL DEFAULT false,
    "cancelledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrderCancellation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContractCancellation" (
    "id" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "cancelledByID" TEXT NOT NULL,
    "reasonCategory" TEXT NOT NULL,
    "isAutomatic" BOOLEAN NOT NULL DEFAULT false,
    "cancelledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cancelledByRole" "Role",

    CONSTRAINT "ContractCancellation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Activity" (
    "id" TEXT NOT NULL,
    "subjectType" "ActivitySubjectType" NOT NULL,
    "performedById" TEXT NOT NULL,
    "activityType" "ActivityType" NOT NULL,
    "description" TEXT NOT NULL,
    "metadata" JSONB,
    "order_id" TEXT,
    "contract_id" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Activity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserRoleHistory" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "fromRole" "Role",
    "toRole" "Role" NOT NULL,
    "reason" TEXT,
    "changedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserRoleHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Contract" (
    "id" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "farmId" TEXT,
    "sellerId" TEXT,
    "productType" "FarmType" NOT NULL,
    "productSubType" TEXT,
    "quantity" TEXT NOT NULL,
    "pricePerUnit" DECIMAL(18,2),
    "weightRangeInKgPerUnit" TEXT,
    "eggSize" "EggSize",
    "eggCategory" "EggCategory",
    "eggSubtype" "EggSubtype",
    "totalOrderValue" DECIMAL(18,2),
    "totalContractValue" DECIMAL(18,2),
    "status" "ContractStatus" NOT NULL DEFAULT 'CONTRACT_PENDING',
    "deliveryLocation" TEXT NOT NULL,
    "deliveryProvince" TEXT NOT NULL,
    "deliveryDistrict" TEXT NOT NULL,
    "deliveryTehsil" TEXT NOT NULL,
    "buyerPhone" TEXT NOT NULL,
    "deliveryFrequency" "DeliveryFrequency" NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "extensionEndDate" TIMESTAMP(3),
    "hasOwnVehicle" BOOLEAN NOT NULL DEFAULT false,
    "sellerProvince" TEXT,
    "sellerDistrict" TEXT,
    "sellerTehsil" TEXT,
    "sellerLocation" TEXT,
    "sellerPhone" TEXT,
    "deliveryTimeSlotStart" TEXT NOT NULL,
    "deliveryTimeSlotEnd" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "isExtendable" BOOLEAN NOT NULL DEFAULT true,
    "maxExtensionDays" INTEGER,
    "autoRenewal" BOOLEAN NOT NULL DEFAULT false,
    "autoRenewalDays" INTEGER,
    "totalOrdersGenerated" INTEGER NOT NULL DEFAULT 0,
    "totalOrdersCompleted" INTEGER NOT NULL DEFAULT 0,
    "avgOrderValue" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "activatedAt" TIMESTAMP(3),

    CONSTRAINT "Contract_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContractExtension" (
    "id" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "requestedBy" TEXT NOT NULL,
    "extensionDays" INTEGER NOT NULL,
    "extensionStartDate" TIMESTAMP(3) NOT NULL,
    "extensionEndDate" TIMESTAMP(3) NOT NULL,
    "reason" TEXT,
    "status" "ContractExtensionStatus" NOT NULL DEFAULT 'CONTRACT_EXTENSION_REQUESTED',
    "respondedBy" TEXT,
    "responseReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "respondedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContractExtension_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomerSupport" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "category" "SupportTicketCategory" NOT NULL DEFAULT 'GENERAL',
    "priority" "SupportTicketPriority" NOT NULL DEFAULT 'MEDIUM',
    "status" "SupportTicketStatus" NOT NULL DEFAULT 'OPEN',
    "userId" TEXT,
    "assignedToId" TEXT,
    "lastResponseAt" TIMESTAMP(3),
    "responseCount" INTEGER NOT NULL DEFAULT 0,
    "resolvedAt" TIMESTAMP(3),
    "resolutionNotes" TEXT,
    "customerSatisfaction" INTEGER,
    "source" TEXT,
    "tags" TEXT[],
    "attachments" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CustomerSupport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupportResponse" (
    "id" TEXT NOT NULL,
    "ticketId" TEXT NOT NULL,
    "responderId" TEXT,
    "isCustomerResponse" BOOLEAN NOT NULL DEFAULT false,
    "message" TEXT NOT NULL,
    "isInternal" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupportResponse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SellerMetrics" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "nextEvaluationDate" TIMESTAMP(3),
    "evaluationCycle" INTEGER NOT NULL DEFAULT 1,
    "sellerLevel" "SellerLevel",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SellerMetrics_pkey" PRIMARY KEY ("id")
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
CREATE UNIQUE INDEX "PasswordReset_token_key" ON "PasswordReset"("token");

-- CreateIndex
CREATE INDEX "PasswordReset_userId_idx" ON "PasswordReset"("userId");

-- CreateIndex
CREATE INDEX "PasswordReset_token_idx" ON "PasswordReset"("token");

-- CreateIndex
CREATE UNIQUE INDEX "UserRole_userId_role_key" ON "UserRole"("userId", "role");

-- CreateIndex
CREATE INDEX "Farm_province_idx" ON "Farm"("province");

-- CreateIndex
CREATE INDEX "Farm_district_idx" ON "Farm"("district");

-- CreateIndex
CREATE INDEX "Farm_province_district_idx" ON "Farm"("province", "district");

-- CreateIndex
CREATE INDEX "Farm_name_idx" ON "Farm"("name");

-- CreateIndex
CREATE INDEX "Farm_id_capacityMode_idx" ON "Farm"("id", "capacityMode");

-- CreateIndex
CREATE INDEX "Farm_id_availableSellingCapacity_idx" ON "Farm"("id", "availableSellingCapacity");

-- CreateIndex
CREATE INDEX "Farm_id_availableDailyCapacity_idx" ON "Farm"("id", "availableDailyCapacity");

-- CreateIndex
CREATE INDEX "FarmCapacityUpdate_farmId_createdAt_idx" ON "FarmCapacityUpdate"("farmId", "createdAt");

-- CreateIndex
CREATE INDEX "FarmCapacityUpdate_createdAt_idx" ON "FarmCapacityUpdate"("createdAt");

-- CreateIndex
CREATE INDEX "Order_contractId_contractOrderSeq_idx" ON "Order"("contractId", "contractOrderSeq");

-- CreateIndex
CREATE INDEX "Order_buyerId_isRecurringOrder_idx" ON "Order"("buyerId", "isRecurringOrder");

-- CreateIndex
CREATE INDEX "Order_deliveryDate_status_idx" ON "Order"("deliveryDate", "status");

-- CreateIndex
CREATE INDEX "Order_buyerId_status_isRecurringOrder_idx" ON "Order"("buyerId", "status", "isRecurringOrder");

-- CreateIndex
CREATE INDEX "Order_createdAt_idx" ON "Order"("createdAt");

-- CreateIndex
CREATE INDEX "Order_status_idx" ON "Order"("status");

-- CreateIndex
CREATE INDEX "Order_deliveryDate_idx" ON "Order"("deliveryDate");

-- CreateIndex
CREATE INDEX "Order_buyerId_createdAt_status_idx" ON "Order"("buyerId", "createdAt", "status");

-- CreateIndex
CREATE INDEX "Order_expiresAt_idx" ON "Order"("expiresAt");

-- CreateIndex
CREATE INDEX "Order_productType_idx" ON "Order"("productType");

-- CreateIndex
CREATE INDEX "Order_buyerId_farmId_idx" ON "Order"("buyerId", "farmId");

-- CreateIndex
CREATE INDEX "Order_deliveryProvince_idx" ON "Order"("deliveryProvince");

-- CreateIndex
CREATE INDEX "Order_deliveryDistrict_idx" ON "Order"("deliveryDistrict");

-- CreateIndex
CREATE INDEX "Order_deliveryProvince_deliveryDistrict_idx" ON "Order"("deliveryProvince", "deliveryDistrict");

-- CreateIndex
CREATE INDEX "Order_id_status_farmId_idx" ON "Order"("id", "status", "farmId");

-- CreateIndex
CREATE INDEX "OrderReport_reportType_status_idx" ON "OrderReport"("reportType", "status");

-- CreateIndex
CREATE INDEX "OrderReport_category_createdAt_idx" ON "OrderReport"("category", "createdAt");

-- CreateIndex
CREATE INDEX "OrderReport_orderId_status_idx" ON "OrderReport"("orderId", "status");

-- CreateIndex
CREATE INDEX "OrderReport_reportedById_status_idx" ON "OrderReport"("reportedById", "status");

-- CreateIndex
CREATE INDEX "OrderReport_reportedAgainstId_status_idx" ON "OrderReport"("reportedAgainstId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "OrderReport_orderId_reportedById_reportedAgainstId_key" ON "OrderReport"("orderId", "reportedById", "reportedAgainstId");

-- CreateIndex
CREATE INDEX "OrderReportStatusHistory_orderReportId_createdAt_idx" ON "OrderReportStatusHistory"("orderReportId", "createdAt");

-- CreateIndex
CREATE INDEX "ContractOffer_contractId_farmId_idx" ON "ContractOffer"("contractId", "farmId");

-- CreateIndex
CREATE INDEX "Offer_orderId_farmId_idx" ON "Offer"("orderId", "farmId");

-- CreateIndex
CREATE INDEX "Offer_orderId_farmId_status_idx" ON "Offer"("orderId", "farmId", "status");

-- CreateIndex
CREATE INDEX "Offer_orderId_farmId_offerAttemptNumber_idx" ON "Offer"("orderId", "farmId", "offerAttemptNumber");

-- CreateIndex
CREATE INDEX "Offer_status_expiresAt_idx" ON "Offer"("status", "expiresAt");

-- CreateIndex
CREATE INDEX "Offer_farmId_status_idx" ON "Offer"("farmId", "status");

-- CreateIndex
CREATE INDEX "OfferResponse_id_counterOfferAccepted_counterOfferRejected_idx" ON "OfferResponse"("id", "counterOfferAccepted", "counterOfferRejected");

-- CreateIndex
CREATE INDEX "Review_sellerId_rating_idx" ON "Review"("sellerId", "rating");

-- CreateIndex
CREATE UNIQUE INDEX "Review_orderId_buyerId_key" ON "Review"("orderId", "buyerId");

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
CREATE INDEX "CommissionPaymentTransactions_sellerId_status_idx" ON "CommissionPaymentTransactions"("sellerId", "status");

-- CreateIndex
CREATE INDEX "CommissionPaymentTransactions_paymentMethod_idx" ON "CommissionPaymentTransactions"("paymentMethod");

-- CreateIndex
CREATE INDEX "CommissionPaymentTransactions_cycleId_status_idx" ON "CommissionPaymentTransactions"("cycleId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "TransportAssignment_orderId_key" ON "TransportAssignment"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX "TransportAssignment_driverCode_key" ON "TransportAssignment"("driverCode");

-- CreateIndex
CREATE INDEX "TransportAssignment_driverCode_idx" ON "TransportAssignment"("driverCode");

-- CreateIndex
CREATE INDEX "TransportAssignment_driverCode_isCodeVerified_idx" ON "TransportAssignment"("driverCode", "isCodeVerified");

-- CreateIndex
CREATE INDEX "TransportAssignment_codeExpiresAt_isCodeVerified_idx" ON "TransportAssignment"("codeExpiresAt", "isCodeVerified");

-- CreateIndex
CREATE INDEX "TransportAssignment_deviceFingerprint_isCodeVerified_idx" ON "TransportAssignment"("deviceFingerprint", "isCodeVerified");

-- CreateIndex
CREATE INDEX "TransportAssignment_orderId_driverCode_idx" ON "TransportAssignment"("orderId", "driverCode");

-- CreateIndex
CREATE INDEX "TransportAssignment_deviceFingerprint_idx" ON "TransportAssignment"("deviceFingerprint");

-- CreateIndex
CREATE UNIQUE INDEX "OrderCancellation_orderId_key" ON "OrderCancellation"("orderId");

-- CreateIndex
CREATE INDEX "OrderCancellation_orderId_cancelledAt_idx" ON "OrderCancellation"("orderId", "cancelledAt");

-- CreateIndex
CREATE INDEX "OrderCancellation_contractId_idx" ON "OrderCancellation"("contractId");

-- CreateIndex
CREATE INDEX "OrderCancellation_cancelledByID_cancelledAt_idx" ON "OrderCancellation"("cancelledByID", "cancelledAt");

-- CreateIndex
CREATE INDEX "OrderCancellation_reasonCategory_idx" ON "OrderCancellation"("reasonCategory");

-- CreateIndex
CREATE UNIQUE INDEX "ContractCancellation_contractId_key" ON "ContractCancellation"("contractId");

-- CreateIndex
CREATE INDEX "ContractCancellation_contractId_cancelledAt_idx" ON "ContractCancellation"("contractId", "cancelledAt");

-- CreateIndex
CREATE INDEX "ContractCancellation_cancelledByID_cancelledAt_idx" ON "ContractCancellation"("cancelledByID", "cancelledAt");

-- CreateIndex
CREATE INDEX "ContractCancellation_reasonCategory_idx" ON "ContractCancellation"("reasonCategory");

-- CreateIndex
CREATE INDEX "Activity_subjectType_createdAt_idx" ON "Activity"("subjectType", "createdAt");

-- CreateIndex
CREATE INDEX "Activity_activityType_createdAt_idx" ON "Activity"("activityType", "createdAt");

-- CreateIndex
CREATE INDEX "Activity_performedById_createdAt_idx" ON "Activity"("performedById", "createdAt");

-- CreateIndex
CREATE INDEX "Activity_order_id_createdAt_idx" ON "Activity"("order_id", "createdAt");

-- CreateIndex
CREATE INDEX "Activity_contract_id_createdAt_idx" ON "Activity"("contract_id", "createdAt");

-- CreateIndex
CREATE INDEX "Contract_buyerId_status_idx" ON "Contract"("buyerId", "status");

-- CreateIndex
CREATE INDEX "Contract_farmId_status_idx" ON "Contract"("farmId", "status");

-- CreateIndex
CREATE INDEX "Contract_productType_status_idx" ON "Contract"("productType", "status");

-- CreateIndex
CREATE INDEX "Contract_startDate_endDate_idx" ON "Contract"("startDate", "endDate");

-- CreateIndex
CREATE INDEX "Contract_deliveryProvince_idx" ON "Contract"("deliveryProvince");

-- CreateIndex
CREATE INDEX "Contract_deliveryDistrict_idx" ON "Contract"("deliveryDistrict");

-- CreateIndex
CREATE INDEX "Contract_deliveryProvince_deliveryDistrict_idx" ON "Contract"("deliveryProvince", "deliveryDistrict");

-- CreateIndex
CREATE INDEX "ContractExtension_contractId_status_idx" ON "ContractExtension"("contractId", "status");

-- CreateIndex
CREATE INDEX "ContractExtension_requestedBy_status_idx" ON "ContractExtension"("requestedBy", "status");

-- CreateIndex
CREATE INDEX "ContractExtension_status_expiresAt_idx" ON "ContractExtension"("status", "expiresAt");

-- CreateIndex
CREATE INDEX "CustomerSupport_status_createdAt_idx" ON "CustomerSupport"("status", "createdAt");

-- CreateIndex
CREATE INDEX "CustomerSupport_category_status_idx" ON "CustomerSupport"("category", "status");

-- CreateIndex
CREATE INDEX "CustomerSupport_priority_status_idx" ON "CustomerSupport"("priority", "status");

-- CreateIndex
CREATE INDEX "CustomerSupport_assignedToId_status_idx" ON "CustomerSupport"("assignedToId", "status");

-- CreateIndex
CREATE INDEX "CustomerSupport_userId_createdAt_idx" ON "CustomerSupport"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "CustomerSupport_email_createdAt_idx" ON "CustomerSupport"("email", "createdAt");

-- CreateIndex
CREATE INDEX "CustomerSupport_phone_createdAt_idx" ON "CustomerSupport"("phone", "createdAt");

-- CreateIndex
CREATE INDEX "SupportResponse_ticketId_createdAt_idx" ON "SupportResponse"("ticketId", "createdAt");

-- CreateIndex
CREATE INDEX "SupportResponse_responderId_createdAt_idx" ON "SupportResponse"("responderId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "SellerMetrics_userId_key" ON "SellerMetrics"("userId");

-- CreateIndex
CREATE INDEX "SellerMetrics_nextEvaluationDate_idx" ON "SellerMetrics"("nextEvaluationDate");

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
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "User_refKey_key" ON "User"("refKey");

-- AddForeignKey
ALTER TABLE "PasswordReset" ADD CONSTRAINT "PasswordReset_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserRole" ADD CONSTRAINT "UserRole_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Farm" ADD CONSTRAINT "Farm_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FarmCapacityUpdate" ADD CONSTRAINT "FarmCapacityUpdate_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FarmCapacityUpdate" ADD CONSTRAINT "FarmCapacityUpdate_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderReport" ADD CONSTRAINT "OrderReport_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderReport" ADD CONSTRAINT "OrderReport_reportedById_fkey" FOREIGN KEY ("reportedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderReport" ADD CONSTRAINT "OrderReport_reportedAgainstId_fkey" FOREIGN KEY ("reportedAgainstId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderReport" ADD CONSTRAINT "OrderReport_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderReportStatusHistory" ADD CONSTRAINT "OrderReportStatusHistory_orderReportId_fkey" FOREIGN KEY ("orderReportId") REFERENCES "OrderReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderReportStatusHistory" ADD CONSTRAINT "OrderReportStatusHistory_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContractOffer" ADD CONSTRAINT "ContractOffer_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContractOffer" ADD CONSTRAINT "ContractOffer_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContractOfferResponse" ADD CONSTRAINT "ContractOfferResponse_contractOfferId_fkey" FOREIGN KEY ("contractOfferId") REFERENCES "ContractOffer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContractOfferResponse" ADD CONSTRAINT "ContractOfferResponse_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Offer" ADD CONSTRAINT "Offer_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Offer" ADD CONSTRAINT "Offer_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OfferResponse" ADD CONSTRAINT "OfferResponse_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "Offer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OfferResponse" ADD CONSTRAINT "OfferResponse_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES "CommissionPaymentCycle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_commissionPaymentId_fkey" FOREIGN KEY ("commissionPaymentId") REFERENCES "CommissionPaymentTransactions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommissionPaymentCycle" ADD CONSTRAINT "CommissionPaymentCycle_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommissionPaymentTransactions" ADD CONSTRAINT "CommissionPaymentTransactions_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommissionPaymentTransactions" ADD CONSTRAINT "CommissionPaymentTransactions_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES "CommissionPaymentCycle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransportAssignment" ADD CONSTRAINT "TransportAssignment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderCancellation" ADD CONSTRAINT "OrderCancellation_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderCancellation" ADD CONSTRAINT "OrderCancellation_cancelledByID_fkey" FOREIGN KEY ("cancelledByID") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderCancellation" ADD CONSTRAINT "OrderCancellation_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContractCancellation" ADD CONSTRAINT "ContractCancellation_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContractCancellation" ADD CONSTRAINT "ContractCancellation_cancelledByID_fkey" FOREIGN KEY ("cancelledByID") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Activity" ADD CONSTRAINT "Activity_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Activity" ADD CONSTRAINT "Activity_contract_id_fkey" FOREIGN KEY ("contract_id") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Activity" ADD CONSTRAINT "Activity_performedById_fkey" FOREIGN KEY ("performedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserRoleHistory" ADD CONSTRAINT "UserRoleHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserRoleHistory" ADD CONSTRAINT "UserRoleHistory_changedBy_fkey" FOREIGN KEY ("changedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contract" ADD CONSTRAINT "Contract_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contract" ADD CONSTRAINT "Contract_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContractExtension" ADD CONSTRAINT "ContractExtension_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContractExtension" ADD CONSTRAINT "ContractExtension_requestedBy_fkey" FOREIGN KEY ("requestedBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContractExtension" ADD CONSTRAINT "ContractExtension_respondedBy_fkey" FOREIGN KEY ("respondedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerSupport" ADD CONSTRAINT "CustomerSupport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerSupport" ADD CONSTRAINT "CustomerSupport_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupportResponse" ADD CONSTRAINT "SupportResponse_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "CustomerSupport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupportResponse" ADD CONSTRAINT "SupportResponse_responderId_fkey" FOREIGN KEY ("responderId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SellerMetrics" ADD CONSTRAINT "SellerMetrics_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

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
