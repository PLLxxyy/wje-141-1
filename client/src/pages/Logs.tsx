import { useState, useEffect } from 'react';
import { logsAPI } from '../api';

interface Log {
  id: number;
  type: string;
  material_id: number;
  material_name: string;
  quantity_change: number;
  operator: string;
  detail: string;
  created_at: string;
}

function formatDateTime(dateStr: string): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function Logs() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLogs();
  }, [typeFilter]);

  async function loadLogs() {
    setLoading(true);
    try {
      const data = await logsAPI.list(typeFilter || undefined);
      setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const typeColors: Record<string, string> = {
    '入库': 'badge-success',
    '出库': 'badge-warning',
    '盘点': 'badge-info',
    '初始入库': 'badge-info',
    '编辑': 'badge-secondary',
  };

  return (
    <div>
      <div className="page-header">
        <h1>操作日志</h1>
        <p>记录每次出入库和盘点的时间、操作人和数量变化</p>
      </div>

      <div className="card">
        <div className="toolbar">
          <select
            className="form-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">全部类型</option>
            <option value="入库">入库</option>
            <option value="出库">出库</option>
            <option value="盘点">盘点</option>
            <option value="编辑">编辑</option>
            <option value="初始入库">初始入库</option>
          </select>
          <span style={{ fontSize: 13, color: '#999' }}>
            共 {logs.length} 条记录
          </span>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>时间</th>
                <th>类型</th>
                <th>物资名称</th>
                <th>数量变化</th>
                <th>操作人</th>
                <th>详情</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 40, color: '#999' }}>加载中...</td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 40, color: '#999' }}>暂无操作日志</td>
                </tr>
              ) : (
                logs.map(log => (
                  <tr key={log.id}>
                    <td style={{ whiteSpace: 'nowrap', fontSize: 13, color: '#888' }}>
                      {formatDateTime(log.created_at)}
                    </td>
                    <td>
                      <span className={`badge ${typeColors[log.type] || 'badge-info'}`}>
                        {log.type}
                      </span>
                    </td>
                    <td style={{ fontWeight: 500 }}>{log.material_name}</td>
                    <td>
                      <span style={{
                        fontWeight: 600,
                        color: log.quantity_change > 0 ? '#2e7d32' : log.quantity_change < 0 ? '#d32f2f' : '#888'
                      }}>
                        {log.quantity_change > 0 ? '+' : ''}{log.quantity_change}
                      </span>
                    </td>
                    <td>{log.operator}</td>
                    <td style={{ fontSize: 13, color: '#666', maxWidth: 300 }}>
                      {log.detail}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
