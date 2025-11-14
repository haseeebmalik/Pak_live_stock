-- AlterTable
ALTER TABLE "TransportAssignment" ADD COLUMN     "deviceFingerprint" TEXT;

-- CreateIndex
CREATE INDEX "TransportAssignment_deviceFingerprint_idx" ON "TransportAssignment"("deviceFingerprint");
