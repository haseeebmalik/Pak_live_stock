-- AlterTable
ALTER TABLE "TransportAssignment" ADD COLUMN     "codeExpiresAt" TIMESTAMP(3),
ADD COLUMN     "codeGeneratedAt" TIMESTAMP(3),
ADD COLUMN     "codeVerifiedAt" TIMESTAMP(3),
ADD COLUMN     "driverCode" TEXT,
ADD COLUMN     "isCodeVerified" BOOLEAN NOT NULL DEFAULT false;
