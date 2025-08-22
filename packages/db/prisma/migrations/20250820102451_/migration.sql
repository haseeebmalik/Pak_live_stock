-- CreateEnum
CREATE TYPE "AnimalStatus" AS ENUM ('NOT_FOR_SALE', 'FOR_SALE', 'SOLD');

-- CreateEnum
CREATE TYPE "AnimalCategory" AS ENUM ('LIVESTOCK', 'PET', 'BIRD', 'AQUATIC');

-- CreateEnum
CREATE TYPE "AnimalSubcategory" AS ENUM ('COW', 'BUFFALO', 'GOAT', 'SHEEP', 'CAMEL', 'HORSE', 'DONKEY', 'MULE', 'DOG', 'CAT', 'RABBIT', 'MONKEY', 'SQUIRREL', 'GUINEA_PIG', 'HAMSTER', 'FISH', 'TURTLE_TORTOISE', 'PARROT', 'PIGEON', 'CHICKEN_HEN', 'DUCK', 'GOOSE', 'TURKEY', 'PEACOCK', 'DOVE', 'LOVEBIRD', 'CANARY', 'BUDGIE', 'COCKATIEL');

-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('IMAGE', 'VIDEO', 'OTHER');

-- CreateEnum
CREATE TYPE "ContentType" AS ENUM ('IMAGE', 'VIDEO', 'TEXT');

-- CreateEnum
CREATE TYPE "HealthStatus" AS ENUM ('EXCELLENT', 'GOOD', 'NEEDS_CARE');

-- CreateEnum
CREATE TYPE "RevieweeType" AS ENUM ('SELLER', 'VET');

-- CreateEnum
CREATE TYPE "AppointmentStatus" AS ENUM ('REQUESTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'SUCCESS', 'FAILED');

-- CreateEnum
CREATE TYPE "PaymentPurpose" AS ENUM ('FEATURED', 'VET_FEE', 'SALE', 'WALLET_TOPUP');

-- CreateEnum
CREATE TYPE "CommissionReferenceType" AS ENUM ('SALE', 'VET_FEE');

-- CreateEnum
CREATE TYPE "AdvertisementPlacement" AS ENUM ('BANNER', 'SIDEBAR', 'NATIVE');

-- CreateEnum
CREATE TYPE "AdvertisementStatus" AS ENUM ('ACTIVE', 'PAUSED', 'EXPIRED');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Role" ADD VALUE 'BUYER';
ALTER TYPE "Role" ADD VALUE 'OWNER';
ALTER TYPE "Role" ADD VALUE 'SELLER';
ALTER TYPE "Role" ADD VALUE 'VET';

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
CREATE TABLE "Owner" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Owner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Seller" (
    "userId" TEXT NOT NULL,
    "country" TEXT,
    "province" TEXT,
    "city" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Seller_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "Animal" (
    "id" TEXT NOT NULL,
    "ownerUserId" TEXT NOT NULL,
    "name" TEXT,
    "category" "AnimalCategory" NOT NULL,
    "subcategory" "AnimalSubcategory" NOT NULL,
    "breed" TEXT,
    "gender" "Gender",
    "ageYears" INTEGER,
    "color" TEXT,
    "weightKg" DECIMAL(8,2),
    "price" DECIMAL(12,2),
    "status" "AnimalStatus" NOT NULL DEFAULT 'NOT_FOR_SALE',
    "priceCurrency" TEXT NOT NULL DEFAULT 'PKR',
    "avatarUrl" TEXT,
    "metadata" JSONB,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "isVetVerified" BOOLEAN NOT NULL DEFAULT false,
    "lastHealthCheck" TIMESTAMP(3),
    "country" TEXT,
    "province" TEXT,
    "city" TEXT,
    "likeCount" INTEGER NOT NULL DEFAULT 0,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "followerCount" INTEGER NOT NULL DEFAULT 0,
    "currentStreakCount" INTEGER NOT NULL DEFAULT 0,
    "lastStreakDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Animal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnimalMedia" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "mediaType" "MediaType" NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnimalMedia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Streak" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "ownerUserId" TEXT,
    "streakDate" TIMESTAMP(3) NOT NULL,
    "contentType" "ContentType" NOT NULL,
    "contentUrl" TEXT,
    "caption" TEXT,
    "likeCount" INTEGER NOT NULL DEFAULT 0,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Streak_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StreakLike" (
    "id" TEXT NOT NULL,
    "streakId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StreakLike_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StreakView" (
    "id" TEXT NOT NULL,
    "streakId" TEXT NOT NULL,
    "userId" TEXT,
    "viewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StreakView_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnimalLike" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnimalLike_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnimalView" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "userId" TEXT,
    "viewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnimalView_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnimalFollow" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnimalFollow_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnimalHealthCheck" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "vetId" TEXT NOT NULL,
    "checkDate" TIMESTAMP(3) NOT NULL,
    "healthStatus" "HealthStatus" NOT NULL,
    "notes" TEXT,
    "validUntil" TIMESTAMP(3),
    "certificateUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnimalHealthCheck_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnimalVaccination" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "vetId" TEXT NOT NULL,
    "vaccineName" TEXT NOT NULL,
    "vaccinationDate" TIMESTAMP(3) NOT NULL,
    "validUntil" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnimalVaccination_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VetAvailability" (
    "id" TEXT NOT NULL,
    "vetId" TEXT NOT NULL,
    "slotDate" TIMESTAMP(3) NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "isBooked" BOOLEAN NOT NULL DEFAULT false,
    "bookedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VetAvailability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VetAppointment" (
    "id" TEXT NOT NULL,
    "vetId" TEXT,
    "ownerUserId" TEXT,
    "animalId" TEXT NOT NULL,
    "slotId" TEXT,
    "status" "AppointmentStatus" NOT NULL DEFAULT 'REQUESTED',
    "feeAmount" DECIMAL(12,2),
    "platformCommission" DECIMAL(12,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VetAppointment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FeaturedListing" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "sellerUserId" TEXT NOT NULL,
    "durationDays" INTEGER NOT NULL,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "amountPaid" DECIMAL(12,2),
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FeaturedListing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sale" (
    "id" TEXT NOT NULL,
    "animalId" TEXT,
    "sellerId" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "salePrice" DECIMAL(12,2) NOT NULL,
    "platformFee" DECIMAL(12,2) NOT NULL,
    "sellerAmount" DECIMAL(12,2) NOT NULL,
    "saleDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdBySystem" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Sale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SellerLevel" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "minSales" INTEGER NOT NULL DEFAULT 0,
    "minRating" DECIMAL(3,2) NOT NULL DEFAULT 0,
    "benefits" JSONB,

    CONSTRAINT "SellerLevel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SellerStat" (
    "sellerId" TEXT NOT NULL,
    "totalSales" INTEGER NOT NULL DEFAULT 0,
    "totalEarnings" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "avgRating" DECIMAL(3,2) NOT NULL DEFAULT 0,
    "currentLevel" INTEGER,
    "lastUpdated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SellerStat_pkey" PRIMARY KEY ("sellerId")
);

-- CreateTable
CREATE TABLE "Review" (
    "id" TEXT NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "revieweeId" TEXT NOT NULL,
    "revieweeType" "RevieweeType" NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "saleId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SellerEarning" (
    "id" TEXT NOT NULL,
    "sellerId" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL,
    "sourceId" TEXT,
    "grossAmount" DECIMAL(12,2) NOT NULL,
    "platformFee" DECIMAL(12,2) NOT NULL,
    "netAmount" DECIMAL(12,2) NOT NULL,
    "paidOut" BOOLEAN NOT NULL DEFAULT false,
    "paidOutAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SellerEarning_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'PKR',
    "provider" TEXT NOT NULL,
    "providerTxn" TEXT,
    "purpose" "PaymentPurpose" NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlatformCommission" (
    "id" TEXT NOT NULL,
    "referenceType" "CommissionReferenceType" NOT NULL,
    "referenceId" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "collectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PlatformCommission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "animalId" TEXT,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Advertisement" (
    "id" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "adTitle" TEXT NOT NULL,
    "adImage" TEXT,
    "adUrl" TEXT,
    "placement" "AdvertisementPlacement" NOT NULL,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "amountPaid" DECIMAL(12,2),
    "status" "AdvertisementStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Advertisement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnimalStat" (
    "animalId" TEXT NOT NULL,
    "likeCount" INTEGER NOT NULL DEFAULT 0,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "followerCount" INTEGER NOT NULL DEFAULT 0,
    "currentStreak" INTEGER NOT NULL DEFAULT 0,
    "lastStreakDate" TIMESTAMP(3),

    CONSTRAINT "AnimalStat_pkey" PRIMARY KEY ("animalId")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserRole_userId_role_key" ON "UserRole"("userId", "role");

-- CreateIndex
CREATE UNIQUE INDEX "Owner_userId_key" ON "Owner"("userId");

-- CreateIndex
CREATE INDEX "Seller_country_idx" ON "Seller"("country");

-- CreateIndex
CREATE INDEX "Seller_province_idx" ON "Seller"("province");

-- CreateIndex
CREATE INDEX "Seller_city_idx" ON "Seller"("city");

-- CreateIndex
CREATE INDEX "Seller_country_province_city_idx" ON "Seller"("country", "province", "city");

-- CreateIndex
CREATE INDEX "Animal_ownerUserId_idx" ON "Animal"("ownerUserId");

-- CreateIndex
CREATE INDEX "Animal_status_idx" ON "Animal"("status");

-- CreateIndex
CREATE INDEX "Animal_category_idx" ON "Animal"("category");

-- CreateIndex
CREATE INDEX "Animal_subcategory_idx" ON "Animal"("subcategory");

-- CreateIndex
CREATE INDEX "Animal_category_subcategory_idx" ON "Animal"("category", "subcategory");

-- CreateIndex
CREATE INDEX "Animal_country_idx" ON "Animal"("country");

-- CreateIndex
CREATE INDEX "Animal_province_idx" ON "Animal"("province");

-- CreateIndex
CREATE INDEX "Animal_city_idx" ON "Animal"("city");

-- CreateIndex
CREATE INDEX "Animal_country_province_city_idx" ON "Animal"("country", "province", "city");

-- CreateIndex
CREATE INDEX "AnimalMedia_animalId_idx" ON "AnimalMedia"("animalId");

-- CreateIndex
CREATE INDEX "Streak_animalId_idx" ON "Streak"("animalId");

-- CreateIndex
CREATE UNIQUE INDEX "Streak_animalId_streakDate_key" ON "Streak"("animalId", "streakDate");

-- CreateIndex
CREATE INDEX "StreakLike_streakId_idx" ON "StreakLike"("streakId");

-- CreateIndex
CREATE UNIQUE INDEX "StreakLike_streakId_userId_key" ON "StreakLike"("streakId", "userId");

-- CreateIndex
CREATE INDEX "StreakView_streakId_idx" ON "StreakView"("streakId");

-- CreateIndex
CREATE INDEX "AnimalLike_animalId_idx" ON "AnimalLike"("animalId");

-- CreateIndex
CREATE UNIQUE INDEX "AnimalLike_animalId_userId_key" ON "AnimalLike"("animalId", "userId");

-- CreateIndex
CREATE INDEX "AnimalView_animalId_idx" ON "AnimalView"("animalId");

-- CreateIndex
CREATE INDEX "AnimalFollow_animalId_idx" ON "AnimalFollow"("animalId");

-- CreateIndex
CREATE UNIQUE INDEX "AnimalFollow_userId_animalId_key" ON "AnimalFollow"("userId", "animalId");

-- CreateIndex
CREATE INDEX "AnimalHealthCheck_animalId_idx" ON "AnimalHealthCheck"("animalId");

-- CreateIndex
CREATE INDEX "AnimalVaccination_animalId_idx" ON "AnimalVaccination"("animalId");

-- CreateIndex
CREATE INDEX "VetAvailability_vetId_idx" ON "VetAvailability"("vetId");

-- CreateIndex
CREATE INDEX "VetAvailability_slotDate_idx" ON "VetAvailability"("slotDate");

-- CreateIndex
CREATE INDEX "VetAppointment_vetId_idx" ON "VetAppointment"("vetId");

-- CreateIndex
CREATE INDEX "VetAppointment_ownerUserId_idx" ON "VetAppointment"("ownerUserId");

-- CreateIndex
CREATE INDEX "FeaturedListing_animalId_idx" ON "FeaturedListing"("animalId");

-- CreateIndex
CREATE INDEX "FeaturedListing_sellerUserId_idx" ON "FeaturedListing"("sellerUserId");

-- CreateIndex
CREATE INDEX "Sale_animalId_idx" ON "Sale"("animalId");

-- CreateIndex
CREATE INDEX "Sale_sellerId_idx" ON "Sale"("sellerId");

-- CreateIndex
CREATE INDEX "Review_revieweeId_idx" ON "Review"("revieweeId");

-- CreateIndex
CREATE INDEX "SellerEarning_sellerId_idx" ON "SellerEarning"("sellerId");

-- CreateIndex
CREATE INDEX "Payment_userId_idx" ON "Payment"("userId");

-- CreateIndex
CREATE INDEX "Notification_userId_idx" ON "Notification"("userId");

-- AddForeignKey
ALTER TABLE "UserRole" ADD CONSTRAINT "UserRole_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Owner" ADD CONSTRAINT "Owner_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Seller" ADD CONSTRAINT "Seller_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Owner"("userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "Owner"("userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalMedia" ADD CONSTRAINT "AnimalMedia_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Streak" ADD CONSTRAINT "Streak_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Streak" ADD CONSTRAINT "Streak_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "Owner"("userId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StreakLike" ADD CONSTRAINT "StreakLike_streakId_fkey" FOREIGN KEY ("streakId") REFERENCES "Streak"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StreakLike" ADD CONSTRAINT "StreakLike_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StreakView" ADD CONSTRAINT "StreakView_streakId_fkey" FOREIGN KEY ("streakId") REFERENCES "Streak"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StreakView" ADD CONSTRAINT "StreakView_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalLike" ADD CONSTRAINT "AnimalLike_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalLike" ADD CONSTRAINT "AnimalLike_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalView" ADD CONSTRAINT "AnimalView_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalView" ADD CONSTRAINT "AnimalView_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalFollow" ADD CONSTRAINT "AnimalFollow_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalFollow" ADD CONSTRAINT "AnimalFollow_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalHealthCheck" ADD CONSTRAINT "AnimalHealthCheck_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalHealthCheck" ADD CONSTRAINT "AnimalHealthCheck_vetId_fkey" FOREIGN KEY ("vetId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalVaccination" ADD CONSTRAINT "AnimalVaccination_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalVaccination" ADD CONSTRAINT "AnimalVaccination_vetId_fkey" FOREIGN KEY ("vetId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VetAvailability" ADD CONSTRAINT "VetAvailability_vetId_fkey" FOREIGN KEY ("vetId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VetAvailability" ADD CONSTRAINT "VetAvailability_bookedBy_fkey" FOREIGN KEY ("bookedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VetAppointment" ADD CONSTRAINT "VetAppointment_vetId_fkey" FOREIGN KEY ("vetId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VetAppointment" ADD CONSTRAINT "VetAppointment_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "Owner"("userId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VetAppointment" ADD CONSTRAINT "VetAppointment_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VetAppointment" ADD CONSTRAINT "VetAppointment_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "VetAvailability"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeaturedListing" ADD CONSTRAINT "FeaturedListing_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeaturedListing" ADD CONSTRAINT "FeaturedListing_sellerUserId_fkey" FOREIGN KEY ("sellerUserId") REFERENCES "Seller"("userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SellerStat" ADD CONSTRAINT "SellerStat_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SellerStat" ADD CONSTRAINT "SellerStat_currentLevel_fkey" FOREIGN KEY ("currentLevel") REFERENCES "SellerLevel"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_revieweeId_fkey" FOREIGN KEY ("revieweeId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SellerEarning" ADD CONSTRAINT "SellerEarning_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalStat" ADD CONSTRAINT "AnimalStat_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
