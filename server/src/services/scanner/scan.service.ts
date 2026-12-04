
import prisma from '../../config/prisma';

import { discoverSourceFiles } from './fileDiscovery.service';
import { discoverRoutes } from './routeDiscovery.service';
import { inferRouteResponseSchema } from './responseSchema.service';
import { saveContractVersion } from './contractVersion.service';

import type { RepositoryAnalysisResult } from './scanner.types';

import { readFile } from 'node:fs/promises';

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

  // 3. Save endpoints and contract versions.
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

    if (route.responseSchema) {
      await saveContractVersion({
        endpointId: endpoint.id,
        scanId,
        responseSchema: route.responseSchema,
        statusCode: route.statusCode ?? null,
      });
    }
  }

  return {
    filesDiscovered: files.length,
    routesDiscovered: allRoutes.length,
    routes: allRoutes,
  };
}
