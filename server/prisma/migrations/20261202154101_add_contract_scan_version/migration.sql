/*
  Warnings:

  - A unique constraint covering the columns `[endpointId,scanId]` on the table `ContractVersion` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "ContractVersion" ADD COLUMN     "scanId" TEXT;

-- CreateIndex
CREATE INDEX "ContractVersion_scanId_idx" ON "ContractVersion"("scanId");

-- CreateIndex
CREATE UNIQUE INDEX "ContractVersion_endpointId_scanId_key" ON "ContractVersion"("endpointId", "scanId");

-- AddForeignKey
ALTER TABLE "ContractVersion" ADD CONSTRAINT "ContractVersion_scanId_fkey" FOREIGN KEY ("scanId") REFERENCES "Scan"("id") ON DELETE SET NULL ON UPDATE CASCADE;
