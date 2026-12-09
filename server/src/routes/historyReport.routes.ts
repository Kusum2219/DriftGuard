
import { Router } from 'express';

import {
  projectHistory,
  endpointChanges,
  scanReport,
  projectReport,
} from '../controllers/historyReport.controller';

const router = Router();

router.get('/projects/:projectId/history', projectHistory);

router.get('/endpoints/:endpointId/changes', endpointChanges);

router.get('/scans/:scanId/report', scanReport);

router.get('/projects/:projectId/report', projectReport);

export default router;
