-- CreateIndex
CREATE INDEX "Bid_orderId_farmId_status_idx" ON "Bid"("orderId", "farmId", "status");

-- CreateIndex
CREATE INDEX "Bid_orderId_farmId_bidAttemptNumber_idx" ON "Bid"("orderId", "farmId", "bidAttemptNumber");

-- CreateIndex
CREATE INDEX "Bid_status_expiresAt_idx" ON "Bid"("status", "expiresAt");

-- CreateIndex
CREATE INDEX "Bid_farmId_status_idx" ON "Bid"("farmId", "status");

-- CreateIndex
CREATE INDEX "TransportAssignment_orderId_driverCode_idx" ON "TransportAssignment"("orderId", "driverCode");
