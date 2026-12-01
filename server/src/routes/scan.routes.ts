
import { Router } from 'express';

import {
  startScan,
  getProjectScans,
  getScanById,
} from '../controllers/scan.controller';

const router = Router();

router.post('/projects/:id/scan', startScan);
router.get('/projects/:id/scans', getProjectScans);
router.get('/scans/:scanId', getScanById);

export default router;
