
import prisma from '../../config/prisma';

import { discoverSourceFiles } from './fileDiscovery.service';
import { discoverRoutes } from './routeDiscovery.service';
import { inferRouteResponseSchema } from './responseSchema.service';
import { saveContractVersion } from './contractVersion.service';

import type { RepositoryAnalysisResult } from './scanner.types';

import { readFile } from 'node:fs/promises';
import { compareSchemas } from './schemaComparison.service';
import type { JsonSchema } from './responseSchema.service';
import { mapProjectConsumers } from './consumerMapping.service';

export async function analyzeRepository(
  projectId: string,
  repositoryPath: string,
  scanId: string,
): Promise<RepositoryAnalysisResult> {
  // 1. Discover source files.
  const files = await discoverSourceFiles(repositoryPath);

  console.log(`Discovered ${files.length} source files.`);

  // 2. Discover routes and infer response schemas.
  const allRoutes: RepositoryAnalysisResult['routes'] = [];

  for (const file of files) {
    try {
      const sourceCode = await readFile(file.absolutePath, 'utf-8');

      const routes = discoverRoutes(file.relativePath, sourceCode);

      for (const route of routes) {
        const inferredResponse = inferRouteResponseSchema(
          sourceCode,
          route.method,
          route.path,
        );

        allRoutes.push({
          ...route,
          responseSchema: inferredResponse.responseSchema,
          statusCode: inferredResponse.statusCode,
        });
      }
    } catch (error) {
      console.error(
        `Unable to analyze file ${file.relativePath}:`,
        error,
      );
    }
  }

  console.log(`Discovered ${allRoutes.length} API routes.`);

  
  // Step 3: Save endpoints, contract versions and detected changes.
  for (const route of allRoutes) {
    const endpoint = await prisma.aPIEndpoint.upsert({
      where: {
        projectId_method_path: {
          projectId,
          method: route.method,
          path: route.path,
        },
      },
      create: {
        projectId,
        method: route.method,
        path: route.path,
        routeFile: route.routeFile,
      },
      update: {
        routeFile: route.routeFile,
      },
    });

    if (!route.responseSchema) {
      continue;
    }

    const versionResult = await saveContractVersion({
      endpointId: endpoint.id,
      scanId,
      responseSchema: route.responseSchema,
      statusCode: route.statusCode ?? null,
    });

    if (!versionResult.previousVersion) {
      continue;
    }

    const detectedChanges = compareSchemas(
  versionResult.previousVersion.responseSchema as JsonSchema,
  versionResult.currentVersion.responseSchema as JsonSchema,
  versionResult.previousVersion.statusCode,
  versionResult.currentVersion.statusCode,
);

    // Remove old results if the same scan is processed again.
    await prisma.change.deleteMany({
      where: {
        endpointId: endpoint.id,
        scanId,
      },
    });

    if (detectedChanges.length > 0) {
      await prisma.change.createMany({
        data: detectedChanges.map((change) => ({
          endpointId: endpoint.id,
          scanId,
          previousVersionId: versionResult.previousVersion!.id,
          currentVersionId: versionResult.currentVersion.id,
          type: change.type,
          severity: change.severity,
          fieldPath: change.fieldPath,
          description: change.description,
        })),
      });
    }
  }

  // Step 4: Map frontend consumers once after all endpoints are saved.
try {
  const consumerSummary = await mapProjectConsumers(
    projectId,
    repositoryPath,
  );

  console.log('Consumer mapping completed:', consumerSummary);
} catch (error) {
  console.error('Consumer mapping failed:', error);
}

  // Step 4: Update the total detected changes for this scan.
  const changesDetected = await prisma.change.count({
    where: {
      scanId,
    },
  });

  await prisma.scan.update({
    where: {
      id: scanId,
    },
    data: {
      changesDetected,
    },
  });
  return {
  filesDiscovered: files.length,
  routesDiscovered: allRoutes.length,
  routes: allRoutes,
};
}
