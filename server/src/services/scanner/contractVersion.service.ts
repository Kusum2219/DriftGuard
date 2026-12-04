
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
    // Check whether this endpoint already has a version
    // associated with the current scan.
    const existingVersion = await tx.contractVersion.findFirst({
      where: {
        endpointId,
        scanId,
      },
    });

    const schema = responseSchema as Prisma.InputJsonValue;

    // If the scan is being processed again, update its version
    // instead of creating a duplicate.
    if (existingVersion) {
      return tx.contractVersion.update({
        where: {
          id: existingVersion.id,
        },
        data: {
          responseSchema: schema,
          statusCode,
        },
      });
    }

    // Find the latest version for this endpoint.
    const latestVersion = await tx.contractVersion.findFirst({
      where: {
        endpointId,
      },
      orderBy: {
        version: 'desc',
      },
      select: {
        version: true,
      },
    });

    const nextVersion = (latestVersion?.version ?? 0) + 1;

    // Create a new contract version.
    return tx.contractVersion.create({
      data: {
        endpointId,
        scanId,
        version: nextVersion,
        responseSchema: schema,
        statusCode,
      },
    });
  });
}
