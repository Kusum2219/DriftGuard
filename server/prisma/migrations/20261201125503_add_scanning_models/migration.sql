-- CreateEnum
CREATE TYPE "ScanStatus" AS ENUM ('PENDING', 'RUNNING', 'COMPLETED', 'FAILED');

-- CreateEnum
CREATE TYPE "ChangeType" AS ENUM ('ENDPOINT_ADDED', 'ENDPOINT_REMOVED', 'FIELD_ADDED', 'FIELD_REMOVED', 'FIELD_TYPE_CHANGED', 'REQUIRED_FIELD_ADDED', 'REQUIRED_FIELD_REMOVED');

-- CreateEnum
CREATE TYPE "ChangeSeverity" AS ENUM ('BREAKING', 'RISKY', 'SAFE');

-- CreateTable
CREATE TABLE "APIEndpoint" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "method" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "routeFile" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "APIEndpoint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContractVersion" (
    "id" TEXT NOT NULL,
    "endpointId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "responseSchema" JSONB NOT NULL,
    "requestSchema" JSONB,
    "statusCode" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContractVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Scan" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "status" "ScanStatus" NOT NULL DEFAULT 'PENDING',
    "commitHash" TEXT,
    "branch" TEXT,
    "endpointsDiscovered" INTEGER NOT NULL DEFAULT 0,
    "changesDetected" INTEGER NOT NULL DEFAULT 0,
    "errorMessage" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "Scan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Change" (
    "id" TEXT NOT NULL,
    "endpointId" TEXT NOT NULL,
    "scanId" TEXT NOT NULL,
    "previousVersionId" TEXT,
    "currentVersionId" TEXT,
    "type" "ChangeType" NOT NULL,
    "severity" "ChangeSeverity" NOT NULL,
    "fieldPath" TEXT,
    "description" TEXT NOT NULL,
    "detectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Change_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsumerReference" (
    "id" TEXT NOT NULL,
    "endpointId" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "componentName" TEXT,
    "lineNumber" INTEGER,
    "usageType" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ConsumerReference_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "APIEndpoint_projectId_idx" ON "APIEndpoint"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "APIEndpoint_projectId_method_path_key" ON "APIEndpoint"("projectId", "method", "path");

-- CreateIndex
CREATE INDEX "ContractVersion_endpointId_createdAt_idx" ON "ContractVersion"("endpointId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ContractVersion_endpointId_version_key" ON "ContractVersion"("endpointId", "version");

-- CreateIndex
CREATE INDEX "Scan_projectId_startedAt_idx" ON "Scan"("projectId", "startedAt");

-- CreateIndex
CREATE INDEX "Scan_status_idx" ON "Scan"("status");

-- CreateIndex
CREATE INDEX "Change_endpointId_idx" ON "Change"("endpointId");

-- CreateIndex
CREATE INDEX "Change_scanId_idx" ON "Change"("scanId");

-- CreateIndex
CREATE INDEX "Change_severity_idx" ON "Change"("severity");

-- CreateIndex
CREATE INDEX "ConsumerReference_endpointId_idx" ON "ConsumerReference"("endpointId");

-- CreateIndex
CREATE INDEX "ConsumerReference_filePath_idx" ON "ConsumerReference"("filePath");

-- AddForeignKey
ALTER TABLE "APIEndpoint" ADD CONSTRAINT "APIEndpoint_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContractVersion" ADD CONSTRAINT "ContractVersion_endpointId_fkey" FOREIGN KEY ("endpointId") REFERENCES "APIEndpoint"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Scan" ADD CONSTRAINT "Scan_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Change" ADD CONSTRAINT "Change_endpointId_fkey" FOREIGN KEY ("endpointId") REFERENCES "APIEndpoint"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Change" ADD CONSTRAINT "Change_scanId_fkey" FOREIGN KEY ("scanId") REFERENCES "Scan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Change" ADD CONSTRAINT "Change_previousVersionId_fkey" FOREIGN KEY ("previousVersionId") REFERENCES "ContractVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Change" ADD CONSTRAINT "Change_currentVersionId_fkey" FOREIGN KEY ("currentVersionId") REFERENCES "ContractVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsumerReference" ADD CONSTRAINT "ConsumerReference_endpointId_fkey" FOREIGN KEY ("endpointId") REFERENCES "APIEndpoint"("id") ON DELETE CASCADE ON UPDATE CASCADE;
