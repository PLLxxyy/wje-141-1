import { Router, Response } from 'express';
import db from '../db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authMiddleware);

// POST /api/stock-in - Stock in operation
router.post('/stock-in', (req: AuthRequest, res: Response): void => {
  const { material_id, quantity, supplier, purchase_date } = req.body;
  const operator = req.user?.username || 'unknown';

  if (!material_id || !quantity || quantity <= 0) {
    res.status(400).json({ error: '请选择物资并填写有效数量' });
    return;
  }

  const material = db.prepare('SELECT * FROM materials WHERE id = ?').get(material_id) as any;
  if (!material) {
    res.status(404).json({ error: '物资不存在' });
    return;
  }

  const newQuantity = material.quantity + quantity;

  db.prepare('UPDATE materials SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(newQuantity, material_id);

  db.prepare(
    'INSERT INTO stock_in_records (material_id, quantity, supplier, purchase_date, operator) VALUES (?, ?, ?, ?, ?)'
  ).run(material_id, quantity, supplier || '', purchase_date || '', operator);

  db.prepare(
    'INSERT INTO operation_logs (type, material_id, material_name, quantity_change, operator, detail) VALUES (?, ?, ?, ?, ?, ?)'
  ).run('入库', material_id, material.name, quantity, operator, `入库: ${material.name}, 数量+${quantity}, 供应商: ${supplier || '-'}`);

  res.json({ success: true, message: `入库成功，当前库存: ${newQuantity}` });
});

// POST /api/stock-out - Stock out operation
router.post('/stock-out', (req: AuthRequest, res: Response): void => {
  const { material_id, quantity, receiver } = req.body;
  const operator = req.user?.username || 'unknown';

  if (!material_id || !quantity || quantity <= 0) {
    res.status(400).json({ error: '请选择物资并填写有效数量' });
    return;
  }

  const material = db.prepare('SELECT * FROM materials WHERE id = ?').get(material_id) as any;
  if (!material) {
    res.status(404).json({ error: '物资不存在' });
    return;
  }

  if (material.quantity < quantity) {
    res.status(400).json({ error: `库存不足，当前库存: ${material.quantity}，申请出库: ${quantity}` });
    return;
  }

  const newQuantity = material.quantity - quantity;

  db.prepare('UPDATE materials SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(newQuantity, material_id);

  db.prepare(
    'INSERT INTO stock_out_records (material_id, quantity, receiver, operator) VALUES (?, ?, ?, ?)'
  ).run(material_id, quantity, receiver || '', operator);

  db.prepare(
    'INSERT INTO operation_logs (type, material_id, material_name, quantity_change, operator, detail) VALUES (?, ?, ?, ?, ?, ?)'
  ).run('出库', material_id, material.name, -quantity, operator, `出库: ${material.name}, 数量-${quantity}, 领用人: ${receiver || '-'}`);

  res.json({ success: true, message: `出库成功，当前库存: ${newQuantity}` });
});

// POST /api/stock-check - Stock check operation
router.post('/stock-check', (req: AuthRequest, res: Response): void => {
  const { material_id, actual_quantity, location } = req.body;
  const operator = req.user?.username || 'unknown';

  if (material_id === undefined || actual_quantity === undefined) {
    res.status(400).json({ error: '请填写完整盘点信息' });
    return;
  }

  const material = db.prepare('SELECT * FROM materials WHERE id = ?').get(material_id) as any;
  if (!material) {
    res.status(404).json({ error: '物资不存在' });
    return;
  }

  const hasDifference = material.quantity !== actual_quantity ? 1 : 0;

  db.prepare(
    'INSERT INTO stock_checks (material_id, system_quantity, actual_quantity, location, operator, has_difference) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(material_id, material.quantity, actual_quantity, location || material.location, operator, hasDifference);

  // Update material quantity to actual
  db.prepare('UPDATE materials SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(actual_quantity, material_id);

  const diff = actual_quantity - material.quantity;
  const detail = hasDifference
    ? `盘点差异: ${material.name}, 系统:${material.quantity}, 实盘:${actual_quantity}, 差异:${diff > 0 ? '+' : ''}${diff}`
    : `盘点一致: ${material.name}, 数量:${actual_quantity}`;

  db.prepare(
    'INSERT INTO operation_logs (type, material_id, material_name, quantity_change, operator, detail) VALUES (?, ?, ?, ?, ?, ?)'
  ).run('盘点', material_id, material.name, diff, operator, detail);

  res.json({
    success: true,
    hasDifference: !!hasDifference,
    message: hasDifference ? `盘点完成，存在差异: ${diff > 0 ? '+' : ''}${diff}` : '盘点完成，数量一致'
  });
});

// GET /api/stock-check/recent - Get recent stock checks
router.get('/stock-check/recent', (_req: AuthRequest, res: Response): void => {
  const checks = db.prepare(`
    SELECT sc.*, m.name as material_name, m.code as material_code, m.location as material_location
    FROM stock_checks sc
    JOIN materials m ON sc.material_id = m.id
    ORDER BY sc.created_at DESC
    LIMIT 50
  `).all();
  res.json(checks);
});

export default router;
