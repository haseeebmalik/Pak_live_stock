-- CreateEnum
CREATE TYPE "EggCategory" AS ENUM ('TABLE_EGGS', 'HATCHING_EGGS');

-- CreateEnum
CREATE TYPE "EggSubtype" AS ENUM ('DESI', 'POULTRY_LAYER', 'GOLDEN', 'FERTILE_LAYER_EGG', 'FERTILE_BROILER_EGG');

-- CreateEnum
CREATE TYPE "SupportTicketStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'ESCALATED');

-- CreateEnum
CREATE TYPE "SupportTicketCategory" AS ENUM ('GENERAL', 'TECHNICAL', 'PAYMENTS', 'PARTNERSHIP');

-- CreateEnum
CREATE TYPE "SupportTicketPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');

-- AlterTable
ALTER TABLE "Contract" ADD COLUMN     "eggCategory" "EggCategory",
ADD COLUMN     "eggSubtype" "EggSubtype";

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "eggCategory" "EggCategory",
ADD COLUMN     "eggSubtype" "EggSubtype";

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

-- AddForeignKey
ALTER TABLE "CustomerSupport" ADD CONSTRAINT "CustomerSupport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomerSupport" ADD CONSTRAINT "CustomerSupport_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupportResponse" ADD CONSTRAINT "SupportResponse_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "CustomerSupport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupportResponse" ADD CONSTRAINT "SupportResponse_responderId_fkey" FOREIGN KEY ("responderId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
