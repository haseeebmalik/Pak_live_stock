-- CreateIndex
CREATE INDEX "BidResponse_id_counterOfferAccepted_counterOfferRejected_idx" ON "BidResponse"("id", "counterOfferAccepted", "counterOfferRejected");

-- CreateIndex
CREATE INDEX "Farm_id_capacityMode_idx" ON "Farm"("id", "capacityMode");

-- CreateIndex
CREATE INDEX "Farm_id_availableSellingCapacity_idx" ON "Farm"("id", "availableSellingCapacity");

-- CreateIndex
CREATE INDEX "Farm_id_availableDailyCapacity_idx" ON "Farm"("id", "availableDailyCapacity");

-- CreateIndex
CREATE INDEX "Order_id_status_farmId_idx" ON "Order"("id", "status", "farmId");
