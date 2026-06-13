import { useState, useEffect, FormEvent } from 'react';
import { materialsAPI, inventoryAPI } from '../api';

interface Material {
  id: number;
  code: string;
  name: string;
  model: string;
  quantity: number;
  location: string;
}

interface CheckResult {
  hasDifference: boolean;
  message: string;
}

interface CheckRecord {
  id: number;
  material_id: number;
  material_name: string;
  material_code: string;
  system_quantity: number;
  actual_quantity: number;
  location: string;
  operator: string;
  has_difference: number;
  created_at: string;
}

export default function StockCheck() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [materialId, setMaterialId] = useState('');
  const [actualQuantity, setActualQuantity] = useState('');
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [checkResult, setCheckResult] = useState<CheckResult | null>(null);
  const [recentChecks, setRecentChecks] = useState<CheckRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [mats, checks] = await Promise.all([
        materialsAPI.list(),
        inventoryAPI.recentChecks(),
      ]);
      setMaterials(mats);
      setRecentChecks(checks);
    } catch (err) {
      console.error(err);
    }
  }

  const selectedMaterial = materials.find(m => m.id === parseInt(materialId));

  useEffect(() => {
    if (selectedMaterial) {
      setLocation(selectedMaterial.location);
    }
  }, [materialId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setCheckResult(null);
    setLoading(true);

    try {
      const result = await inventoryAPI.stockCheck({
        material_id: parseInt(materialId),
        actual_quantity: parseInt(actualQuantity),
        location,
      });
      setCheckResult(result);
      setMessage({ type: result.hasDifference ? 'error' : 'success', text: result.message });
      setMaterialId('');
      setActualQuantity('');
      setLocation('');
      loadData();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || '盘点失败' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>盘点功能</h1>
        <p>按物资逐项核对，标记差异</p>
      </div>

      {message && (
        <div className={`message ${message.type === 'success' ? 'message-success' : 'message-error'}`}>
          {message.text}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <div className="card">
          <div className="card-header">
            <h3>盘点录入</h3>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>选择物资 *</label>
              <select
                className="form-select"
                value={materialId}
                onChange={(e) => setMaterialId(e.target.value)}
                required
              >
                <option value="">-- 请选择物资 --</option>
                {materials.map(m => (
                  <option key={m.id} value={m.id}>
                    [{m.code}] {m.name} - {m.model} (系统库存: {m.quantity})
                  </option>
                ))}
              </select>
            </div>

            {selectedMaterial && (
              <div style={{ padding: '12px 16px', background: '#f5f5f5', borderRadius: 6, marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ color: '#888', fontSize: 13 }}>系统数量</span>
                  <span style={{ fontWeight: 600, fontSize: 18 }}>{selectedMaterial.quantity}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#888', fontSize: 13 }}>存放位置</span>
                  <span style={{ fontSize: 13 }}>{selectedMaterial.location}</span>
                </div>
              </div>
            )}

            <div className="form-group">
              <label>实盘数量 *</label>
              <input
                type="number"
                className="form-input"
                value={actualQuantity}
                onChange={(e) => setActualQuantity(e.target.value)}
                min="0"
                placeholder="请输入实际清点数量"
                required
              />
              {selectedMaterial && actualQuantity && parseInt(actualQuantity) !== selectedMaterial.quantity && (
                <p style={{ color: '#e65100', fontSize: 12, marginTop: 4 }}>
                  差异: {parseInt(actualQuantity) - selectedMaterial.quantity > 0 ? '+' : ''}
                  {parseInt(actualQuantity) - selectedMaterial.quantity}
                </p>
              )}
            </div>

            <div className="form-group">
              <label>盘点位置</label>
              <input
                type="text"
                className="form-input"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="存放位置"
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
              {loading ? '处理中...' : '提交盘点'}
            </button>
          </form>

          {checkResult && (
            <div className={`check-result ${checkResult.hasDifference ? 'check-diff' : 'check-match'}`} style={{ marginTop: 16 }}>
              {checkResult.message}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3>最近盘点记录</h3>
          </div>
          {recentChecks.length === 0 ? (
            <div className="empty-state">
              <div className="icon">🔍</div>
              <p>暂无盘点记录</p>
            </div>
          ) : (
            <div style={{ maxHeight: 500, overflowY: 'auto' }}>
              {recentChecks.map(check => (
                <div
                  key={check.id}
                  style={{
                    padding: '12px 0',
                    borderBottom: '1px solid #f5f5f5',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontWeight: 500, fontSize: 14 }}>
                      {check.material_name}
                    </span>
                    {check.has_difference ? (
                      <span className="badge badge-danger">有差异</span>
                    ) : (
                      <span className="badge badge-success">一致</span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#888' }}>
                    <span>系统: {check.system_quantity}</span>
                    <span>实盘: {check.actual_quantity}</span>
                    {check.has_difference ? (
                      <span style={{ color: '#d32f2f', fontWeight: 500 }}>
                        差异: {check.actual_quantity - check.system_quantity > 0 ? '+' : ''}
                        {check.actual_quantity - check.system_quantity}
                      </span>
                    ) : null}
                    <span>操作人: {check.operator}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
