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

// PUT /api/materials/:id - Update material
router.put('/:id', (req: AuthRequest, res: Response): void => {
  const { name, model, category, location } = req.body;
  const operator = req.user?.username || 'unknown';
  const id = req.params.id;

  const material = db.prepare('SELECT * FROM materials WHERE id = ?').get(id) as any;
  if (!material) {
    res.status(404).json({ error: '物资不存在' });
    return;
  }

  if (!name || !category) {
    res.status(400).json({ error: '物资名称和分类不能为空' });
    return;
  }

  const newName = name !== undefined ? name : material.name;
  const newModel = model !== undefined ? model : material.model;
  const newCategory = category !== undefined ? category : material.category;
  const newLocation = location !== undefined ? location : material.location;

  db.prepare(
    'UPDATE materials SET name = ?, model = ?, category = ?, location = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
  ).run(newName, newModel, newCategory, newLocation, id);

  const changes: string[] = [];
  if (newName !== material.name) changes.push(`名称: ${material.name} → ${newName}`);
  if (newModel !== material.model) changes.push(`型号: ${material.model || '-'} → ${newModel || '-'}`);
  if (newCategory !== material.category) changes.push(`分类: ${material.category} → ${newCategory}`);
  if (newLocation !== material.location) changes.push(`位置: ${material.location || '-'} → ${newLocation || '-'}`);

  const detail = changes.length > 0
    ? `编辑物资: ${material.name}, ${changes.join('; ')}`
    : `编辑物资: ${material.name}, 无变更`;

  db.prepare(
    'INSERT INTO operation_logs (type, material_id, material_name, quantity_change, operator, detail) VALUES (?, ?, ?, ?, ?, ?)'
  ).run('编辑', id, newName, 0, operator, detail);

  const updated = db.prepare('SELECT * FROM materials WHERE id = ?').get(id);
  res.json(updated);
});

export default router;
