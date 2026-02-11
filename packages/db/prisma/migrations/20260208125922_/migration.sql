-- AlterTable
ALTER TABLE "Offer" ADD COLUMN     "flockId" TEXT,
ADD COLUMN     "weightPerBirdKg" DECIMAL(18,3);

-- CreateIndex
CREATE INDEX "Offer_flockId_idx" ON "Offer"("flockId");

-- AddForeignKey
ALTER TABLE "Offer" ADD CONSTRAINT "Offer_flockId_fkey" FOREIGN KEY ("flockId") REFERENCES "PoultryFlock"("id") ON DELETE SET NULL ON UPDATE CASCADE;
