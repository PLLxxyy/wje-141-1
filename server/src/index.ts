import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import materialRoutes from './routes/materials';
import inventoryRoutes from './routes/inventory';
import logRoutes from './routes/logs';
import { seed } from './seed';

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Seed database on startup
seed();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/logs', logRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: '消防物资仓库管理系统运行正常' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
