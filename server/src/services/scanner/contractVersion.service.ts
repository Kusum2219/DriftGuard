
import prisma from '../../config/prisma';
import { Prisma } from '@prisma/client';

import type { JsonSchema } from './responseSchema.service';

interface SaveContractVersionInput {
  endpointId: string;
  scanId: string;
  responseSchema: JsonSchema;
  statusCode: number | null;
}

export async function saveContractVersion(
  input: SaveContractVersionInput,
) {
  const {
    endpointId,
    scanId,
    responseSchema,
    statusCode,
  } = input;

  return prisma.$transaction(async (tx) => {
    const existingVersion = await tx.contractVersion.findFirst({
      where: {
        endpointId,
        scanId,
      },
    });

    const schema = responseSchema as Prisma.InputJsonValue;

    // Reprocessing the same scan updates its existing version.
    if (existingVersion) {
      const updatedVersion = await tx.contractVersion.update({
        where: {
          id: existingVersion.id,
        },
        data: {
          responseSchema: schema,
          statusCode,
        },
      });

      const previousVersion = await tx.contractVersion.findFirst({
        where: {
          endpointId,
          version: {
            lt: existingVersion.version,
          },
        },
        orderBy: {
          version: 'desc',
        },
      });

      return {
        currentVersion: updatedVersion,
        previousVersion,
      };
    }

    // Find the latest version before creating a new one.
    const previousVersion = await tx.contractVersion.findFirst({
      where: {
        endpointId,
      },
      orderBy: {
        version: 'desc',
      },
    });

    const nextVersion = (previousVersion?.version ?? 0) + 1;

    const currentVersion = await tx.contractVersion.create({
      data: {
        endpointId,
        scanId,
        version: nextVersion,
        responseSchema: schema,
        statusCode,
      },
    });

    return {
      currentVersion,
      previousVersion,
    };
  });
}
