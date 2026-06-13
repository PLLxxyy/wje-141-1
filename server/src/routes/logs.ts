import { Router, Response } from 'express';
import db from '../db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// GET /api/logs - Get operation logs
router.get('/', (req: AuthRequest, res: Response): void => {
  const { type, limit } = req.query;
  let sql = 'SELECT * FROM operation_logs WHERE 1=1';
  const params: any[] = [];

  if (type && typeof type === 'string' && type !== '全部') {
    sql += ' AND type = ?';
    params.push(type);
  }

  sql += ' ORDER BY created_at DESC';

  const maxLimit = limit ? parseInt(limit as string, 10) : 100;
  sql += ' LIMIT ?';
  params.push(maxLimit);

  const logs = db.prepare(sql).all(...params);
  res.json(logs);
});

export default router;
