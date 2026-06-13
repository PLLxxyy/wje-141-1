import { useState, useEffect, FormEvent } from 'react';
import { materialsAPI, inventoryAPI } from '../api';

interface Material {
  id: number;
  code: string;
  name: string;
  model: string;
  quantity: number;
}

export default function StockIn() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [materialId, setMaterialId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [supplier, setSupplier] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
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
    setLoading(true);

    try {
      const result = await inventoryAPI.stockIn({
        material_id: parseInt(materialId),
        quantity: parseInt(quantity),
        supplier,
        purchase_date: purchaseDate,
      });
      setMessage({ type: 'success', text: result.message });
      setMaterialId('');
      setQuantity('');
      setSupplier('');
      setPurchaseDate('');
      loadMaterials();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || '入库失败' });
    } finally {
      setLoading(false);
    }
  }

  const selectedMaterial = materials.find(m => m.id === parseInt(materialId));

  return (
    <div>
      <div className="page-header">
        <h1>入库操作</h1>
        <p>物资入库登记，增加库存数量</p>
      </div>

      {message && (
        <div className={`message ${message.type === 'success' ? 'message-success' : 'message-error'}`}>
          {message.text}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <div className="card-header">
            <h3>入库信息</h3>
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
                    [{m.code}] {m.name} - {m.model} (库存: {m.quantity})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>入库数量 *</label>
              <input
                type="number"
                className="form-input"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                min="1"
                placeholder="请输入入库数量"
                required
              />
            </div>

            <div className="form-group">
              <label>供应商</label>
              <input
                type="text"
                className="form-input"
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                placeholder="请输入供应商名称"
              />
            </div>

            <div className="form-group">
              <label>采购日期</label>
              <input
                type="date"
                className="form-input"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
              {loading ? '处理中...' : '确认入库'}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>物资信息预览</h3>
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
              {quantity && parseInt(quantity) > 0 && (
                <div style={{ padding: '16px', background: '#e8f5e9', borderRadius: 8, marginTop: 12 }}>
                  <span style={{ fontSize: 13, color: '#2e7d32' }}>入库后库存</span>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#2e7d32' }}>
                    {selectedMaterial.quantity + parseInt(quantity)}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state">
              <div className="icon">📦</div>
              <p>请先选择物资</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
