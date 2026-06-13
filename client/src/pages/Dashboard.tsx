import { useState, useEffect } from 'react';
import { materialsAPI, logsAPI } from '../api';
import { useNavigate } from 'react-router-dom';

interface Material {
  id: number;
  code: string;
  name: string;
  model: string;
  category: string;
  quantity: number;
  location: string;
  expiry_date: string;
}

interface Log {
  id: number;
  type: string;
  material_name: string;
  quantity_change: number;
  operator: string;
  detail: string;
  created_at: string;
}

function isExpiringSoon(dateStr: string): boolean {
  if (!dateStr) return false;
  const expiry = new Date(dateStr);
  const now = new Date();
  const diff = expiry.getTime() - now.getTime();
  const days = diff / (1000 * 60 * 60 * 24);
  return days <= 30 && days >= 0;
}

function isExpired(dateStr: string): boolean {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date();
}

export default function Dashboard() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [mats, logData] = await Promise.all([
        materialsAPI.list(),
        logsAPI.list(undefined, 5),
      ]);
      setMaterials(mats);
      setLogs(logData);
    } catch (err) {
      console.error(err);
    }
  }

  const totalItems = materials.length;
  const totalQuantity = materials.reduce((sum, m) => sum + m.quantity, 0);
  const expiringCount = materials.filter(m => isExpiringSoon(m.expiry_date)).length;
  const expiredCount = materials.filter(m => isExpired(m.expiry_date)).length;

  const categories = [...new Set(materials.map(m => m.category))];

  return (
    <div>
      <div className="page-header">
        <h1>仓库总览</h1>
        <p>消防物资仓库实时数据概览</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-value">{totalItems}</div>
          <div className="stat-label">物资种类</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔢</div>
          <div className="stat-value">{totalQuantity}</div>
          <div className="stat-label">总库存量</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⚠️</div>
          <div className="stat-value" style={{ color: '#e65100' }}>{expiringCount}</div>
          <div className="stat-label">即将过期（30天内）</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔴</div>
          <div className="stat-value" style={{ color: '#d32f2f' }}>{expiredCount}</div>
          <div className="stat-label">已过期</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <div className="card-header">
            <h3>分类统计</h3>
          </div>
          {categories.map(cat => {
            const catItems = materials.filter(m => m.category === cat);
            const catQty = catItems.reduce((s, m) => s + m.quantity, 0);
            return (
              <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f5f5f5' }}>
                <span style={{ fontSize: 14 }}>{cat}</span>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{catItems.length} 种 / {catQty} 件</span>
              </div>
            );
          })}
        </div>

        <div className="card">
          <div className="card-header">
            <h3>最近操作</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/logs')}>查看全部</button>
          </div>
          {logs.length === 0 ? (
            <p style={{ color: '#999', textAlign: 'center', padding: 20 }}>暂无操作记录</p>
          ) : (
            logs.map(log => (
              <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f5f5f5' }}>
                <div>
                  <span className={`badge ${log.type === '入库' ? 'badge-success' : log.type === '出库' ? 'badge-warning' : 'badge-info'}`}>
                    {log.type}
                  </span>
                  <span style={{ marginLeft: 8, fontSize: 13 }}>{log.material_name}</span>
                </div>
                <span style={{ fontSize: 12, color: '#999' }}>{log.operator}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
