
import type { Request, Response } from 'express';

import prisma from '../config/prisma';
import { cloneRepository } from '../services/scanner/repository.service';
import { analyzeRepository } from '../services/scanner/scan.service';

function getParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] : value ?? '';
}

// Process repository scan in the background.

async function processRepositoryScan(
  scanId: string,
  repositoryUrl: string,
): Promise<void> {
  try {
    const scan = await prisma.scan.findUnique({
      where: { id: scanId },
      select: { projectId: true },
    });

    if (!scan) {
      throw new Error('Scan record not found.');
    }

    await prisma.scan.update({
      where: { id: scanId },
      data: { status: 'RUNNING' },
    });

    const cloneResult = await cloneRepository(repositoryUrl, scanId);

    const analysis = await analyzeRepository(
      scan.projectId,
      cloneResult.repositoryPath,
      scanId,
    );

    await prisma.scan.update({
      where: { id: scanId },
      data: {
        status: 'COMPLETED',
        commitHash: cloneResult.commitHash,
        branch: cloneResult.branch,
        endpointsDiscovered: analysis.routesDiscovered,
        completedAt: new Date(),
      },
    });

    console.log(`Scan ${scanId} completed successfully.`);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown scan error';

    console.error(`Scan ${scanId} failed:`, message);

    await prisma.scan.update({
      where: { id: scanId },
      data: {
        status: 'FAILED',
        errorMessage: message,
        completedAt: new Date(),
      },
    });
  }
}


// POST /api/projects/:id/scan
export async function startScan(req: Request, res: Response) {
  const projectId = getParam(req.params.id);

  if (!projectId) {
    res.status(400).json({
      success: false,
      message: 'Project ID is required.',
    });
    return;
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });

  if (!project) {
    res.status(404).json({
      success: false,
      message: 'Project not found.',
    });
    return;
  }

  const scan = await prisma.scan.create({
    data: {
      projectId,
      status: 'PENDING',
    },
  });

  void processRepositoryScan(scan.id, project.repositoryUrl);

  res.status(202).json({
    success: true,
    message: 'Repository scan started successfully.',
    data: scan,
  });
}

// GET /api/projects/:id/scans
export async function getProjectScans(req: Request, res: Response) {
  const projectId = getParam(req.params.id);

  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });

  if (!project) {
    res.status(404).json({
      success: false,
      message: 'Project not found.',
    });
    return;
  }

  const scans = await prisma.scan.findMany({
    where: { projectId },
    orderBy: { startedAt: 'desc' },
  });

  res.status(200).json({
    success: true,
    count: scans.length,
    data: scans,
  });
}

// GET /api/scans/:scanId
export async function getScanById(req: Request, res: Response) {
  const scanId = getParam(req.params.scanId);

  const scan = await prisma.scan.findUnique({
    where: { id: scanId },
  });

  if (!scan) {
    res.status(404).json({
      success: false,
      message: 'Scan not found.',
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: scan,
  });
}
