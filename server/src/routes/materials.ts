import { Router, Response } from 'express';
import db from '../db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/materials - List all materials with optional search and filter
router.get('/', (req: AuthRequest, res: Response): void => {
  const { search, category } = req.query;
  let sql = 'SELECT * FROM materials WHERE 1=1';
  const params: any[] = [];

  if (search && typeof search === 'string') {
    sql += ' AND (name LIKE ? OR code LIKE ? OR model LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term, term);
  }

  if (category && typeof category === 'string' && category !== '全部') {
    sql += ' AND category = ?';
    params.push(category);
  }

  sql += ' ORDER BY updated_at DESC';

  const materials = db.prepare(sql).all(...params);
  res.json(materials);
});

// GET /api/materials/categories - Get distinct categories
router.get('/categories', (_req: AuthRequest, res: Response): void => {
  const categories = db.prepare('SELECT DISTINCT category FROM materials ORDER BY category').all() as any[];
  res.json(categories.map((c: any) => c.category));
});

// GET /api/materials/:id - Get single material
router.get('/:id', (req: AuthRequest, res: Response): void => {
  const material = db.prepare('SELECT * FROM materials WHERE id = ?').get(req.params.id);
  if (!material) {
    res.status(404).json({ error: '物资不存在' });
    return;
  }
  res.json(material);
});

export default router;
