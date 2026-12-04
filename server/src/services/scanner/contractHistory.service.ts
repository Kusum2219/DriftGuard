
import prisma from '../../config/prisma';

export async function getEndpointContractHistory(
  endpointId: string,
) {
  return prisma.contractVersion.findMany({
    where: {
      endpointId,
    },
    orderBy: {
      version: 'desc',
    },
    select: {
      id: true,
      version: true,
      responseSchema: true,
      requestSchema: true,
      statusCode: true,
      scanId: true,
      createdAt: true,
    },
  });
}

export async function getContractVersionById(
  versionId: string,
) {
  return prisma.contractVersion.findUnique({
    where: {
      id: versionId,
    },
    include: {
      endpoint: {
        select: {
          method: true,
          path: true,
          routeFile: true,
        },
      },
      scan: {
        select: {
          id: true,
          commitHash: true,
          branch: true,
          startedAt: true,
        },
      },
    },
  });
}
