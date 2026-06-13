import { useState, useEffect, FormEvent } from 'react';
import { materialsAPI, inventoryAPI } from '../api';

interface Material {
  id: number;
  code: string;
  name: string;
  model: string;
  quantity: number;
}

export default function StockOut() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [materialId, setMaterialId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [receiver, setReceiver] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadMaterials();
  }, []);

  async function loadMaterials() {
    try {
      const data = await materialsAPI.list();
      setMaterials(data);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);

    const qty = parseInt(quantity);
    const selected = materials.find(m => m.id === parseInt(materialId));

    if (selected && qty > selected.quantity) {
      setMessage({ type: 'error', text: `库存不足！当前库存 ${selected.quantity}，申请出库 ${qty}` });
      return;
    }

    setLoading(true);
    try {
      const result = await inventoryAPI.stockOut({
        material_id: parseInt(materialId),
        quantity: qty,
        receiver,
      });
      setMessage({ type: 'success', text: result.message });
      setMaterialId('');
      setQuantity('');
      setReceiver('');
      loadMaterials();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || '出库失败' });
    } finally {
      setLoading(false);
    }
  }

  const selectedMaterial = materials.find(m => m.id === parseInt(materialId));
  const qty = parseInt(quantity) || 0;
  const insufficient = selectedMaterial && qty > selectedMaterial.quantity;

  return (
    <div>
      <div className="page-header">
        <h1>出库操作</h1>
        <p>物资出库登记，扣减库存数量</p>
      </div>

      {message && (
        <div className={`message ${message.type === 'success' ? 'message-success' : 'message-error'}`}>
          {message.text}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <div className="card-header">
            <h3>出库信息</h3>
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
                {materials.filter(m => m.quantity > 0).map(m => (
                  <option key={m.id} value={m.id}>
                    [{m.code}] {m.name} - {m.model} (库存: {m.quantity})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>出库数量 *</label>
              <input
                type="number"
                className="form-input"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                min="1"
                max={selectedMaterial?.quantity || undefined}
                placeholder="请输入出库数量"
                required
              />
              {insufficient && (
                <p style={{ color: '#d32f2f', fontSize: 12, marginTop: 4 }}>
                  超出可用库存（可用: {selectedMaterial?.quantity}）
                </p>
              )}
            </div>

            <div className="form-group">
              <label>领用人 *</label>
              <input
                type="text"
                className="form-input"
                value={receiver}
                onChange={(e) => setReceiver(e.target.value)}
                placeholder="请输入领用人姓名"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || !!insufficient}
              style={{ width: '100%' }}
            >
              {loading ? '处理中...' : '确认出库'}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>库存预览</h3>
          </div>
          {selectedMaterial ? (
            <div>
              <div style={{ padding: '12px 0', borderBottom: '1px solid #f5f5f5' }}>
                <span style={{ color: '#888', fontSize: 13 }}>编号</span>
                <div style={{ fontSize: 15, fontWeight: 500 }}>{selectedMaterial.code}</div>
              </div>
              <div style={{ padding: '12px 0', borderBottom: '1px solid #f5f5f5' }}>
                <span style={{ color: '#888', fontSize: 13 }}>名称</span>
                <div style={{ fontSize: 15, fontWeight: 500 }}>{selectedMaterial.name}</div>
              </div>
              <div style={{ padding: '12px 0', borderBottom: '1px solid #f5f5f5' }}>
                <span style={{ color: '#888', fontSize: 13 }}>型号</span>
                <div style={{ fontSize: 15 }}>{selectedMaterial.model}</div>
              </div>
              <div style={{ padding: '12px 0' }}>
                <span style={{ color: '#888', fontSize: 13 }}>当前库存</span>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#1a1a2e' }}>{selectedMaterial.quantity}</div>
              </div>
              {qty > 0 && !insufficient && (
                <div style={{ padding: '16px', background: '#fff3e0', borderRadius: 8, marginTop: 12 }}>
                  <span style={{ fontSize: 13, color: '#e65100' }}>出库后库存</span>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#e65100' }}>
                    {selectedMaterial.quantity - qty}
                  </div>
                </div>
              )}
              {insufficient && (
                <div style={{ padding: '16px', background: '#ffebee', borderRadius: 8, marginTop: 12 }}>
                  <span style={{ fontSize: 13, color: '#c62828' }}>库存不足，无法出库</span>
                  <div style={{ fontSize: 14, color: '#c62828', marginTop: 4 }}>
                    需要 {qty}，可用 {selectedMaterial.quantity}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state">
              <div className="icon">📤</div>
              <p>请先选择物资</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
