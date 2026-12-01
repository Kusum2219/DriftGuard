
import type { Request, Response } from 'express';
import prisma from '../config/prisma';

function getParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] : value ?? '';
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

  res.status(202).json({
    success: true,
    message: 'Scan request created successfully.',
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
