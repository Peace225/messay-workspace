import { Router, Request, Response } from 'express';
import departmentRoutes from './department.routes';
import reportRoutes from './report.routes';

const router = Router();

router.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'success', message: 'API Messay Workspace opérationnelle 🚀' });
});

router.use('/departments', departmentRoutes);
router.use('/reports', reportRoutes);

export default router;