
import type { Request, Response } from 'express';
import {
  getProjectEndpoints,
  getEndpointDetails,
} from '../services/scanner/endpointQuery.service';

export async function projectEndpoints(
  req: Request,
  res: Response,
) {
  try {
    const projectId = String(req.params.projectId);
    const endpoints = await getProjectEndpoints(projectId);

    res.status(200).json({
      success: true,
      count: endpoints.length,
      data: endpoints,
    });
  } catch (error) {
    console.error('Project endpoints error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch project endpoints.',
    });
  }
}

export async function endpointDetails(
  req: Request,
  res: Response,
) {
  try {
    const endpointId = String(req.params.endpointId);
    const endpoint = await getEndpointDetails(endpointId);

    if (!endpoint) {
      res.status(404).json({
        success: false,
        message: 'Endpoint not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: endpoint,
    });
  } catch (error) {
    console.error('Endpoint details error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch endpoint details.',
    });
  }
}
