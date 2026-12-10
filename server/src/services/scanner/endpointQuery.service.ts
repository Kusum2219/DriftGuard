
import prisma from '../../config/prisma';

export async function getProjectEndpoints(projectId: string) {
  return prisma.aPIEndpoint.findMany({
    where: { projectId },
    orderBy: [
      { method: 'asc' },
      { path: 'asc' },
    ],
    include: {
      versions: {
        orderBy: { version: 'desc' },
        take: 1,
        select: {
          id: true,
          version: true,
          statusCode: true,
          responseSchema: true,
          createdAt: true,
        },
      },
      _count: {
        select: {
          changes: true,
          consumers: true,
          versions: true,
        },
      },
    },
  });
}

export async function getEndpointDetails(endpointId: string) {
  return prisma.aPIEndpoint.findUnique({
    where: { id: endpointId },
    include: {
      versions: {
        orderBy: { version: 'desc' },
      },
      consumers: {
        orderBy: { filePath: 'asc' },
      },
      changes: {
        orderBy: { detectedAt: 'desc' },
      },
    },
  });
}
