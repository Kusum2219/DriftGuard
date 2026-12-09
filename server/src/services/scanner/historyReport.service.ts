
import prisma from '../../config/prisma';

// 1. Get complete scan history of a project
export async function getProjectHistory(projectId: string) {
  return prisma.scan.findMany({
    where: { projectId },
    orderBy: { startedAt: 'desc' },
    select: {
      id: true,
      status: true,
      commitHash: true,
      branch: true,
      endpointsDiscovered: true,
      changesDetected: true,
      errorMessage: true,
      startedAt: true,
      completedAt: true,
      _count: {
        select: {
          changes: true,
        },
      },
    },
  });
}

// 2. Get all changes detected for an endpoint
export async function getEndpointChanges(endpointId: string) {
  return prisma.change.findMany({
    where: { endpointId },
    orderBy: { detectedAt: 'desc' },
    include: {
      scan: {
        select: {
          id: true,
          status: true,
          commitHash: true,
          startedAt: true,
        },
      },
      previousVersion: {
        select: {
          id: true,
          version: true,
          statusCode: true,
        },
      },
      currentVersion: {
        select: {
          id: true,
          version: true,
          statusCode: true,
        },
      },
    },
  });
}

// 3. Get detailed report for one scan
export async function getScanReport(scanId: string) {
  const scan = await prisma.scan.findUnique({
    where: { id: scanId },
    include: {
      project: {
        select: {
          id: true,
          name: true,
          repositoryUrl: true,
        },
      },
      changes: {
        orderBy: { detectedAt: 'desc' },
        include: {
          endpoint: {
            select: {
              id: true,
              method: true,
              path: true,
              routeFile: true,
            },
          },
          previousVersion: {
            select: {
              version: true,
              statusCode: true,
              responseSchema: true,
            },
          },
          currentVersion: {
            select: {
              version: true,
              statusCode: true,
              responseSchema: true,
            },
          },
        },
      },
    },
  });

  if (!scan) return null;

  const summary = {
    total: scan.changes.length,
    breaking: scan.changes.filter(
      (change) => change.severity === 'BREAKING',
    ).length,
    risky: scan.changes.filter(
      (change) => change.severity === 'RISKY',
    ).length,
    safe: scan.changes.filter(
      (change) => change.severity === 'SAFE',
    ).length,
  };

  return {
    scan,
    summary,
  };
}

// 4. Get complete report for a project
export async function getProjectReport(projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      name: true,
      repositoryUrl: true,
      description: true,
      createdAt: true,
      scans: {
        orderBy: { startedAt: 'desc' },
        include: {
          changes: {
            include: {
              endpoint: {
                select: {
                  id: true,
                  method: true,
                  path: true,
                },
              },
            },
          },
        },
      },
      _count: {
        select: {
          endpoints: true,
          scans: true,
        },
      },
    },
  });

  if (!project) return null;

  const allChanges = project.scans.flatMap(
    (scan) => scan.changes,
  );

  const summary = {
    totalScans: project._count.scans,
    totalEndpoints: project._count.endpoints,
    totalChanges: allChanges.length,
    breaking: allChanges.filter(
      (change) => change.severity === 'BREAKING',
    ).length,
    risky: allChanges.filter(
      (change) => change.severity === 'RISKY',
    ).length,
    safe: allChanges.filter(
      (change) => change.severity === 'SAFE',
    ).length,
    completedScans: project.scans.filter(
      (scan) => scan.status === 'COMPLETED',
    ).length,
    failedScans: project.scans.filter(
      (scan) => scan.status === 'FAILED',
    ).length,
  };

  return {
    project: {
      id: project.id,
      name: project.name,
      repositoryUrl: project.repositoryUrl,
      description: project.description,
      createdAt: project.createdAt,
    },
    summary,
    scans: project.scans,
  };
}
