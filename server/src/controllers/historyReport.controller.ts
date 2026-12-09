
import type { Request, Response } from 'express';

import {
  getProjectHistory,
  getEndpointChanges,
  getScanReport,
  getProjectReport,
} from '../services/scanner/historyReport.service';

// Project scan history
export async function projectHistory(
  req: Request,
  res: Response,
) {
  try {
    const projectId = String(req.params.projectId);

    const history = await getProjectHistory(projectId);

    res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    console.error('Project history error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch project history.',
    });
  }
}

// Endpoint change history
export async function endpointChanges(
  req: Request,
  res: Response,
) {
  try {
    const endpointId = String(req.params.endpointId);

    const changes = await getEndpointChanges(endpointId);

    res.status(200).json({
      success: true,
      count: changes.length,
      data: changes,
    });
  } catch (error) {
    console.error('Endpoint changes error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch endpoint changes.',
    });
  }
}

// Individual scan report
export async function scanReport(
  req: Request,
  res: Response,
) {
  try {
    const scanId = String(req.params.scanId);

    const report = await getScanReport(scanId);

    if (!report) {
      res.status(404).json({
        success: false,
        message: 'Scan report not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error('Scan report error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to generate scan report.',
    });
  }
}

// Complete project report
export async function projectReport(
  req: Request,
  res: Response,
) {
  try {
    const projectId = String(req.params.projectId);

    const report = await getProjectReport(projectId);

    if (!report) {
      res.status(404).json({
        success: false,
        message: 'Project report not found.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error('Project report error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to generate project report.',
    });
  }
}
