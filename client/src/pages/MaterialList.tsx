import { useState, useEffect } from 'react';
import { materialsAPI } from '../api';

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

function formatDate(dateStr: string): string {
  if (!dateStr) return '-';
  return dateStr.split('T')[0];
}

export default function MaterialList() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadMaterials();
  }, [search, category]);

  async function loadCategories() {
    try {
      const cats = await materialsAPI.getCategories();
      setCategories(cats);
    } catch (err) {
      console.error(err);
    }
  }

  async function loadMaterials() {
    setLoading(true);
    try {
      const data = await materialsAPI.list(search || undefined, category || undefined);
      setMaterials(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>物资列表</h1>
        <p>查看和管理所有消防物资</p>
      </div>

      <div className="card">
        <div className="toolbar">
          <input
            type="text"
            className="form-input"
            placeholder="搜索物资名称、编号或型号..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">全部分类</option>
            {categories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <span style={{ fontSize: 13, color: '#999' }}>
            共 {materials.length} 项物资
          </span>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>编号</th>
                <th>物资名称</th>
                <th>型号</th>
                <th>分类</th>
                <th>库存数量</th>
                <th>存放位置</th>
                <th>有效期</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</td>
                </tr>
              ) : materials.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 40, color: '#999' }}>暂无物资数据</td>
                </tr>
              ) : (
                materials.map(m => {
                  const expired = isExpired(m.expiry_date);
                  const expiring = isExpiringSoon(m.expiry_date);
                  const rowClass = expired || expiring ? 'expiring-soon' : '';
                  return (
                    <tr key={m.id} className={rowClass}>
                      <td>{m.code}</td>
                      <td style={{ fontWeight: 500 }}>{m.name}</td>
                      <td>{m.model}</td>
                      <td>{m.category}</td>
                      <td>
                        <span style={{ fontWeight: 600, color: m.quantity === 0 ? '#d32f2f' : '#333' }}>
                          {m.quantity}
                        </span>
                      </td>
                      <td>{m.location}</td>
                      <td style={{ color: expired ? '#d32f2f' : expiring ? '#e65100' : '#333', fontWeight: expired || expiring ? 600 : 400 }}>
                        {formatDate(m.expiry_date)}
                      </td>
                      <td>
                        {expired ? (
                          <span className="badge badge-danger">已过期</span>
                        ) : expiring ? (
                          <span className="badge badge-warning">即将过期</span>
                        ) : (
                          <span className="badge badge-success">正常</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
