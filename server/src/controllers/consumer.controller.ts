
import type { Request, Response } from 'express';

import {
  getEndpointConsumers,
  getProjectConsumers,
  getAffectedConsumersByScan,
} from '../services/scanner/consumerQuery.service';

// Get consumers of one endpoint
export async function endpointConsumers(
  req: Request,
  res: Response,
) {
  try {
    const endpointId = String(req.params.endpointId);

    const consumers = await getEndpointConsumers(endpointId);

    res.status(200).json({
      success: true,
      count: consumers.length,
      data: consumers,
    });
  } catch (error) {
    console.error('Endpoint consumer error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch endpoint consumers.',
    });
  }
}

// Get all frontend consumers of a project
export async function projectConsumers(
  req: Request,
  res: Response,
) {
  try {
    const projectId = String(req.params.projectId);

    const consumers = await getProjectConsumers(projectId);

    res.status(200).json({
      success: true,
      count: consumers.length,
      data: consumers,
    });
  } catch (error) {
    console.error('Project consumer error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch project consumers.',
    });
  }
}

// Get frontend files affected by breaking changes in a scan
export async function affectedConsumers(
  req: Request,
  res: Response,
) {
  try {
    const scanId = String(req.params.scanId);

    const result = await getAffectedConsumersByScan(scanId);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Affected consumer error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch affected consumers.',
    });
  }
}
