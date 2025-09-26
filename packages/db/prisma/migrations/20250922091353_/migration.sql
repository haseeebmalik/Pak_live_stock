-- CreateEnum
CREATE TYPE "FarmType" AS ENUM ('CHICKEN', 'EGG', 'MILK');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('ORDER_PENDING', 'ORDER_CANCELLED', 'ORDER_CONFIRMED', 'ORDER_DISPATCHED', 'ORDER_ARRIVED', 'ORDER_DELIVERED', 'ORDER_EXPIRED', 'ORDER_SCHEDULED');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "BidStatus" AS ENUM ('BID_PENDING', 'BID_ACCEPTED', 'BID_REJECTED', 'BID_COUNTERED', 'BID_WITHDRAWN', 'BID_EXPIRED');

-- CreateEnum
CREATE TYPE "BidAction" AS ENUM ('ACCEPT', 'REJECT', 'COUNTER');

-- CreateEnum
CREATE TYPE "ContractBidStatus" AS ENUM ('CONTRACT_BID_PENDING', 'CONTRACT_BID_ACCEPTED', 'CONTRACT_BID_REJECTED', 'CONTRACT_BID_COUNTERED', 'CONTRACT_BID_WITHDRAWN', 'CONTRACT_BID_EXPIRED');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "ActivityType" AS ENUM ('ORDER_PENDING', 'ORDER_CANCELLED', 'ORDER_CONFIRMED', 'ORDER_DISPATCHED', 'ORDER_ARRIVED', 'ORDER_DELIVERED', 'ORDER_EXPIRED', 'ORDER_SCHEDULED', 'BID_SUBMITTED', 'BID_ACCEPTED', 'BID_REJECTED', 'BID_COUNTERED', 'BID_WITHDRAWN', 'BID_EXPIRED', 'CONTRACT_BID_SUBMITTED', 'CONTRACT_BID_ACCEPTED', 'CONTRACT_BID_REJECTED', 'CONTRACT_BID_COUNTERED', 'CONTRACT_BID_WITHDRAWN', 'CONTRACT_BID_EXPIRED', 'CONTRACT_PENDING', 'CONTRACT_CONFIRMED', 'CONTRACT_ACTIVE', 'CONTRACT_PAUSED', 'CONTRACT_EXPIRED', 'CONTRACT_CANCELLED', 'CONTRACT_TERMINATED', 'CONTRACT_ENDED', 'CONTRACT_EXTENSION_REQUEST_WITHDRAWN', 'CONTRACT_EXTENSION_REQUEST_EXPIRED', 'CONTRACT_EXTENSION_REQUESTED', 'CONTRACT_EXTENSION_ACCEPTED', 'CONTRACT_EXTENSION_REJECTED');

-- CreateEnum
CREATE TYPE "ActivitySubjectType" AS ENUM ('ORDER', 'CONTRACT');

-- CreateEnum
CREATE TYPE "ContractStatus" AS ENUM ('CONTRACT_PENDING', 'CONTRACT_CONFIRMED', 'CONTRACT_ACTIVE', 'CONTRACT_PAUSED', 'CONTRACT_EXPIRED', 'CONTRACT_CANCELLED', 'CONTRACT_TERMINATED', 'CONTRACT_ENDED');

-- CreateEnum
CREATE TYPE "DeliveryFrequency" AS ENUM ('DAILY', 'EVERY_2_DAYS', 'EVERY_3_DAYS', 'WEEKLY');

-- CreateEnum
CREATE TYPE "ContractExtensionStatus" AS ENUM ('CONTRACT_EXTENSION_REQUEST_WITHDRAWN', 'CONTRACT_EXTENSION_REQUEST_EXPIRED', 'CONTRACT_EXTENSION_REQUESTED', 'CONTRACT_EXTENSION_ACCEPTED', 'CONTRACT_EXTENSION_REJECTED');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "password" TEXT;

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
    "location" JSONB,
    "totalCapacity" JSONB NOT NULL,
    "currentSellingCapacity" JSONB NOT NULL,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "rating" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "totalOrders" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Farm_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FarmCapacityUpdate" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "previousCapacity" JSONB NOT NULL,
    "newCapacity" JSONB NOT NULL,
    "updateReason" TEXT,
    "updatedBy" TEXT NOT NULL,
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
    "quantity" JSONB NOT NULL,
    "pricePerUnit" DECIMAL(18,2),
    "totalAmount" DECIMAL(18,2),
    "status" "OrderStatus" NOT NULL DEFAULT 'ORDER_PENDING',
    "deliveryAddress" JSONB NOT NULL,
    "deliveryDate" TIMESTAMP(3) NOT NULL,
    "deliveryTimeSlot" JSONB NOT NULL,
    "hasOwnVehicle" BOOLEAN NOT NULL DEFAULT false,
    "marketRateReference" DECIMAL(18,2) NOT NULL,
    "expiresAt" TIMESTAMP(3),
    "isRecurringOrder" BOOLEAN NOT NULL DEFAULT false,
    "contractOrderSeq" INTEGER,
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
    "reason" TEXT NOT NULL,
    "status" "ReportStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrderReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContractBid" (
    "id" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "pricePerUnit" DECIMAL(18,2) NOT NULL,
    "totalContractValue" DECIMAL(18,2) NOT NULL,
    "proposedStartDate" TIMESTAMP(3) NOT NULL,
    "offersTransport" BOOLEAN NOT NULL DEFAULT false,
    "fuelContributionRequest" DECIMAL(5,2) NOT NULL,
    "status" "ContractBidStatus" NOT NULL DEFAULT 'CONTRACT_BID_PENDING',
    "bidAttemptNumber" INTEGER NOT NULL DEFAULT 1,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContractBid_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContractBidResponse" (
    "id" TEXT NOT NULL,
    "contractBidId" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "action" "BidAction" NOT NULL,
    "counterPricePerUnit" DECIMAL(18,2),
    "counterTotalContractValue" DECIMAL(18,2),
    "counterStartDate" TIMESTAMP(3),
    "counterTransportOffer" BOOLEAN,
    "counterFuelContribution" DECIMAL(5,2),
    "counterOfferAccepted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContractBidResponse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Bid" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "pricePerUnit" DECIMAL(18,2) NOT NULL,
    "totalAmount" DECIMAL(18,2) NOT NULL,
    "proposedDeliveryDate" TIMESTAMP(3) NOT NULL,
    "offersTransport" BOOLEAN NOT NULL DEFAULT false,
    "fuelContributionRequest" DECIMAL(5,2) NOT NULL,
    "status" "BidStatus" NOT NULL DEFAULT 'BID_PENDING',
    "bidAttemptNumber" INTEGER NOT NULL DEFAULT 1,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Bid_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BidResponse" (
    "id" TEXT NOT NULL,
    "bidId" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "action" "BidAction" NOT NULL,
    "counterPricePerUnit" DECIMAL(18,2),
    "counterDeliveryDate" TIMESTAMP(3),
    "counterTransportOffer" BOOLEAN,
    "counterFuelContribution" DECIMAL(5,2),
    "counterOfferAccepted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BidResponse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Review" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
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
    "amount" DECIMAL(18,2) NOT NULL,
    "commission" DECIMAL(18,2) NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "paymentMethod" TEXT,
    "transactionId" TEXT,
    "processedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TransportAssignment" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "driverName" TEXT,
    "driverPhone" TEXT,
    "vehicleNumber" TEXT,
    "whatsappLocationLink" TEXT,
    "dropOffMapLink" TEXT,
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
    "quantity" JSONB NOT NULL,
    "pricePerUnit" DECIMAL(18,2),
    "totalContractValue" DECIMAL(18,2),
    "status" "ContractStatus" NOT NULL DEFAULT 'CONTRACT_PENDING',
    "deliveryAddress" JSONB NOT NULL,
    "deliveryFrequency" "DeliveryFrequency" NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "extensionEndDate" TIMESTAMP(3),
    "hasOwnVehicle" BOOLEAN NOT NULL DEFAULT false,
    "deliveryTimeSlot" JSONB NOT NULL,
    "includeWeekends" BOOLEAN NOT NULL DEFAULT false,
    "includeHolidays" BOOLEAN NOT NULL DEFAULT false,
    "marketRateReference" DECIMAL(18,2) NOT NULL,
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
    "lastOrderGeneratedAt" TIMESTAMP(3),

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
CREATE TABLE "PriceHistory" (
    "id" TEXT NOT NULL,
    "productType" "FarmType" NOT NULL,
    "subType" TEXT NOT NULL,
    "size" TEXT,
    "pricePerUnit" DECIMAL(10,2) NOT NULL,
    "unit" TEXT NOT NULL,
    "region" TEXT,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "recordedBy" TEXT,

    CONSTRAINT "PriceHistory_pkey" PRIMARY KEY ("id")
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
CREATE INDEX "Order_contractId_contractOrderSeq_idx" ON "Order"("contractId", "contractOrderSeq");

-- CreateIndex
CREATE INDEX "Order_buyerId_isRecurringOrder_idx" ON "Order"("buyerId", "isRecurringOrder");

-- CreateIndex
CREATE INDEX "Order_deliveryDate_status_idx" ON "Order"("deliveryDate", "status");

-- CreateIndex
CREATE INDEX "ContractBid_contractId_farmId_idx" ON "ContractBid"("contractId", "farmId");

-- CreateIndex
CREATE INDEX "Bid_orderId_farmId_idx" ON "Bid"("orderId", "farmId");

-- CreateIndex
CREATE UNIQUE INDEX "Review_orderId_buyerId_key" ON "Review"("orderId", "buyerId");

-- CreateIndex
CREATE UNIQUE INDEX "TransportAssignment_orderId_key" ON "TransportAssignment"("orderId");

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
CREATE INDEX "ContractExtension_contractId_status_idx" ON "ContractExtension"("contractId", "status");

-- CreateIndex
CREATE INDEX "ContractExtension_requestedBy_status_idx" ON "ContractExtension"("requestedBy", "status");

-- CreateIndex
CREATE INDEX "ContractExtension_status_expiresAt_idx" ON "ContractExtension"("status", "expiresAt");

-- CreateIndex
CREATE INDEX "PriceHistory_productType_subType_recordedAt_idx" ON "PriceHistory"("productType", "subType", "recordedAt");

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
ALTER TABLE "ContractBid" ADD CONSTRAINT "ContractBid_contractId_fkey" FOREIGN KEY ("contractId") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContractBid" ADD CONSTRAINT "ContractBid_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContractBidResponse" ADD CONSTRAINT "ContractBidResponse_contractBidId_fkey" FOREIGN KEY ("contractBidId") REFERENCES "ContractBid"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContractBidResponse" ADD CONSTRAINT "ContractBidResponse_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bid" ADD CONSTRAINT "Bid_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bid" ADD CONSTRAINT "Bid_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BidResponse" ADD CONSTRAINT "BidResponse_bidId_fkey" FOREIGN KEY ("bidId") REFERENCES "Bid"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BidResponse" ADD CONSTRAINT "BidResponse_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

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
