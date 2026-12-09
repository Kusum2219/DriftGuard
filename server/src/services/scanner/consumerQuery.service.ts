
import prisma from '../../config/prisma';

export async function getEndpointConsumers(endpointId: string) {
  return prisma.consumerReference.findMany({
    where: { endpointId },
    orderBy: [
      { filePath: 'asc' },
      { lineNumber: 'asc' },
    ],
    select: {
      id: true,
      filePath: true,
      componentName: true,
      lineNumber: true,
      usageType: true,
      httpMethod: true,
      apiUrl: true,
      createdAt: true,
    },
  });
}

export async function getProjectConsumers(projectId: string) {
  return prisma.consumerReference.findMany({
    where: {
      endpoint: {
        projectId,
      },
    },
    orderBy: [
      { filePath: 'asc' },
      { lineNumber: 'asc' },
    ],
    include: {
      endpoint: {
        select: {
          id: true,
          method: true,
          path: true,
        },
      },
    },
  });
}

export async function getAffectedConsumersByScan(scanId: string) {
  const changes = await prisma.change.findMany({
    where: {
      scanId,
      severity: 'BREAKING',
    },
    select: {
      endpointId: true,
      type: true,
      fieldPath: true,
      description: true,
      endpoint: {
        select: {
          method: true,
          path: true,
        },
      },
    },
  });

  const endpointIds = [
    ...new Set(changes.map((change) => change.endpointId)),
  ];

  const consumers = await prisma.consumerReference.findMany({
    where: {
      endpointId: {
        in: endpointIds,
      },
    },
    include: {
      endpoint: {
        select: {
          method: true,
          path: true,
        },
      },
    },
  });

  return {
    breakingChanges: changes,
    affectedConsumers: consumers,
    affectedFiles: [
      ...new Set(consumers.map((consumer) => consumer.filePath)),
    ],
  };
}
