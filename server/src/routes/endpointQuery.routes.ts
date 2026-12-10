
import { Router } from 'express';
import {
  projectEndpoints,
  endpointDetails,
} from '../controllers/endpointQuery.controller';

const router = Router();

router.get('/projects/:projectId/endpoints', projectEndpoints);
router.get('/endpoints/:endpointId/details', endpointDetails);

export default router;
