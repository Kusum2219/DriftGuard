
import { Router } from 'express';

import {
  endpointConsumers,
  projectConsumers,
  affectedConsumers,
} from '../controllers/consumer.controller';

const router = Router();

router.get(
  '/endpoints/:endpointId/consumers',
  endpointConsumers,
);

router.get(
  '/projects/:projectId/consumers',
  projectConsumers,
);

router.get(
  '/scans/:scanId/affected-consumers',
  affectedConsumers,
);

export default router;
