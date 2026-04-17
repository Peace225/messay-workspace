import { Router } from 'express';
import { getReports, submitReport } from '../controllers/report.controller';

const router = Router();

router.get('/', getReports);
router.post('/', submitReport);

export default router;