
import type { Request, Response } from 'express';

import {
  getEndpointContractHistory,
  getContractVersionById,
} from '../services/scanner/contractHistory.service';

export async function getContractHistory(
  req: Request,
  res: Response,
) {
  try {
    const endpointId = String(req.params.endpointId);

    const history = await getEndpointContractHistory(endpointId);

    res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    console.error('Contract history error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to fetch contract history.',
    });
  }
}

export async function getContractVersion(
  req: Request,
  res: Response,
) {
  try {
    const versionId = String(req.params.versionId);

    const version = await getContractVersionById(versionId);

    if (!version) {
      res.status(404).json({
        success: false,
        message: 'Contract version not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: version,
    });
  } catch (error) {
    console.error('Contract version error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to fetch contract version.',
    });
  }
}
