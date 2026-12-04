
import { Router } from 'express';

import {
  getContractHistory,
  getContractVersion,
} from '../controllers/contract.controller';

const router = Router();

router.get(
  '/endpoints/:endpointId/contracts',
  getContractHistory,
);

router.get(
  '/contracts/:versionId',
  getContractVersion,
);

export default router;
