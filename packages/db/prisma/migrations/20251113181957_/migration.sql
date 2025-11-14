/*
  Warnings:

  - A unique constraint covering the columns `[driverCode]` on the table `TransportAssignment` will be added. If there are existing duplicate values, this will fail.

*/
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
