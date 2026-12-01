
import { Router, type Request, type Response } from 'express';
import prisma from '../config/prisma';

const router = Router();

// Helper: Safely extract project ID from Express params
function getProjectId(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] : value ?? '';
}

// GET all projects
router.get('/', async (_req: Request, res: Response) => {
  const projects = await prisma.project.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  });

  res.status(200).json({
    success: true,
    count: projects.length,
    data: projects,
  });
});

// GET project by ID
router.get('/:id', async (req: Request, res: Response) => {
  const projectId = getProjectId(req.params.id);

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

  res.status(200).json({
    success: true,
    data: project,
  });
});

// CREATE project
router.post('/', async (req: Request, res: Response) => {
  const { name, repositoryUrl, description = '' } = req.body;

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof repositoryUrl !== 'string' ||
    !repositoryUrl.trim()
  ) {
    res.status(400).json({
      success: false,
      message: 'Project name and repository URL are required.',
    });
    return;
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(repositoryUrl.trim());
  } catch {
    res.status(400).json({
      success: false,
      message: 'Invalid repository URL.',
    });
    return;
  }

  if (
    !['github.com', 'www.github.com'].includes(parsedUrl.hostname) ||
    parsedUrl.pathname.split('/').filter(Boolean).length < 2
  ) {
    res.status(400).json({
      success: false,
      message: 'Please provide a valid GitHub repository URL.',
    });
    return;
  }

  if (typeof description !== 'string') {
    res.status(400).json({
      success: false,
      message: 'Description must be text.',
    });
    return;
  }

  const normalizedUrl = `https://github.com/${parsedUrl.pathname
    .split('/')
    .filter(Boolean)
    .slice(0, 2)
    .join('/')}`.toLowerCase();

  const project = await prisma.project.create({
    data: {
      name: name.trim(),
      repositoryUrl: normalizedUrl,
      description: description.trim(),
    },
  });

  res.status(201).json({
    success: true,
    message: 'Project created successfully.',
    data: project,
  });
});

// UPDATE project
router.patch('/:id', async (req: Request, res: Response) => {
  const projectId = getProjectId(req.params.id);
  const { name, description } = req.body;

  if (
    (name !== undefined && (typeof name !== 'string' || !name.trim())) ||
    (description !== undefined && typeof description !== 'string')
  ) {
    res.status(400).json({
      success: false,
      message: 'Invalid project details.',
    });
    return;
  }

  const project = await prisma.project.update({
    where: { id: projectId },
    data: {
      ...(name !== undefined && { name: name.trim() }),
      ...(description !== undefined && { description: description.trim() }),
    },
  });

  res.status(200).json({
    success: true,
    message: 'Project updated successfully.',
    data: project,
  });
});

// DELETE project
router.delete('/:id', async (req: Request, res: Response) => {
  const projectId = getProjectId(req.params.id);

  await prisma.project.delete({
    where: { id: projectId },
  });

  res.status(200).json({
    success: true,
    message: 'Project deleted successfully.',
  });
});

export default router;
