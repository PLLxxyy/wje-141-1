import db from './db';
import bcrypt from 'bcryptjs';

export function seed() {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count > 0) {
    console.log('Database already seeded, skipping...');
    return;
  }

  console.log('Seeding database...');

  // Create admin user
  const hashedPassword = bcrypt.hashSync('123456', 10);
  db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)').run('admin', hashedPassword, 'admin');

  // Insert sample materials
  const materials = [
    { code: 'MHQ-001', name: '干粉灭火器', model: 'ABC-4kg', category: '灭火器', quantity: 50, location: 'A区-1层-货架01', expiry_date: '2026-03-15' },
    { code: 'MHQ-002', name: 'CO2灭火器', model: 'MT-3kg', category: '灭火器', quantity: 30, location: 'A区-1层-货架02', expiry_date: '2025-08-20' },
    { code: 'MHQ-003', name: '泡沫灭火器', model: 'PQ-6L', category: '灭火器', quantity: 25, location: 'A区-2层-货架01', expiry_date: '2027-06-10' },
    { code: 'SD-001', name: '消防水带', model: '65mm-20m', category: '水带', quantity: 40, location: 'B区-1层-货架01', expiry_date: '2028-12-31' },
    { code: 'SD-002', name: '消防水带', model: '80mm-25m', category: '水带', quantity: 20, location: 'B区-1层-货架02', expiry_date: '2028-12-31' },
    { code: 'FDMJ-001', name: '防毒面具', model: 'TZL-30', category: '防毒面具', quantity: 100, location: 'C区-1层-货架01', expiry_date: '2026-01-10' },
    { code: 'FDMJ-002', name: '过滤式防毒面具', model: 'MF-4', category: '防毒面具', quantity: 60, location: 'C区-1层-货架02', expiry_date: '2025-07-01' },
    { code: 'YJD-001', name: '消防应急灯', model: 'LED-3W', category: '应急灯', quantity: 80, location: 'D区-1层-货架01', expiry_date: '2030-12-31' },
    { code: 'YJD-002', name: '疏散指示灯', model: 'SS-2W', category: '应急灯', quantity: 120, location: 'D区-1层-货架02', expiry_date: '2030-12-31' },
    { code: 'XFK-001', name: '消防栓箱', model: 'SG-24', category: '灭火器', quantity: 15, location: 'A区-1层-走廊', expiry_date: '2029-06-30' },
    { code: 'YJY-001', name: '应急药箱', model: 'YX-A', category: '防毒面具', quantity: 10, location: 'C区-2层-货架01', expiry_date: '2025-06-20' },
    { code: 'FHB-001', name: '防火毯', model: 'FT-1.2m', category: '水带', quantity: 35, location: 'B区-2层-货架01', expiry_date: '2027-09-15' },
  ];

  const insertMaterial = db.prepare(
    'INSERT INTO materials (code, name, model, category, quantity, location, expiry_date) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );

  const insertLog = db.prepare(
    'INSERT INTO operation_logs (type, material_name, quantity_change, operator, detail) VALUES (?, ?, ?, ?, ?)'
  );

  for (const m of materials) {
    insertMaterial.run(m.code, m.name, m.model, m.category, m.quantity, m.location, m.expiry_date);
    insertLog.run('初始入库', m.name, m.quantity, '系统', `初始化物资: ${m.name} ${m.model}, 数量: ${m.quantity}`);
  }

  console.log(`Seeded ${materials.length} materials and admin user`);
}

// Run seed if executed directly
seed();
