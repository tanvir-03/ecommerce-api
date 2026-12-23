import { useState, useEffect } from 'react';
import { api, type Order, type User, type Product } from '@/api';

export const OrdersPage = ({ notify }: { notify: (m: string, t?: 'success' | 'error') => void }) => {
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ userId: '', productId: '', quantity: '', price: '' });
  const [placing, setPlacing] = useState(false);
  const [history, setHistory] = useState<{ source: string; data: Order[] } | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    api.users.list().then((r) => setUsers(r.data)).catch(() => {});
    api.products.list().then((r) => setProducts(r.data)).catch(() => {});
  }, []);

  const selectedProduct = products.find((p) => String(p.id) === form.productId);

  const handleProductChange = (productId: string) => {
    const p = products.find((x) => String(x.id) === productId);
    setForm((f) => ({ ...f, productId, price: p ? String(p.price) : '' }));
  };

  const handlePlace = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const qty = Number(form.quantity);
    if (selectedProduct && qty > selectedProduct.stockCount) {
      setError(`Quantity exceeds stock (${selectedProduct.stockCount} available)`);
      return;
    }
    setPlacing(true);
    try {
      await api.orders.place({
        userId: Number(form.userId),
        productId: Number(form.productId),
        quantity: qty,
        price: Number(form.price),
      });
      notify('Order placed successfully', 'success');
      setForm({ userId: '', productId: '', quantity: '', price: '' });
      // refresh products to reflect deducted stock
      api.products.list().then((r) => setProducts(r.data)).catch(() => {});
    } catch (e: any) {
      setError(e.message);
    } finally {
      setPlacing(false);
    }
  };

  const loadHistory = async (userId: string) => {
    if (!userId) return;
    setHistoryLoading(true);
    try {
      const result = await api.orders.history(Number(userId));
      setHistory(result);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleArchive = async () => {
    if (!window.confirm('Archive old orders?')) return;
    try {
      await api.orders.archive();
      notify('Archiving completed', 'success');
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Orders</h1>
        <p>Place orders and view per-user order history (served from the read replica).</p>
      </div>

      <div className="grid">
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h3>Place New Order</h3>
          <form className="form" onSubmit={handlePlace}>
            <div className="form-row">
              <div className="field">
                <label>User</label>
                <select
                  required
                  value={form.userId}
                  onChange={(e) => setForm({ ...form, userId: e.target.value })}
                >
                  <option value="">Select user</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.email} (#{u.id})</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Product</label>
                <select
                  required
                  value={form.productId}
                  onChange={(e) => handleProductChange(e.target.value)}
                >
                  <option value="">Select product</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} (stock: {p.stockCount})</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Quantity</label>
                <input
                  required
                  type="number"
                  min="1"
                  max={selectedProduct?.stockCount}
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Price</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  readOnly
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>
            </div>
            {selectedProduct && (
              <div style={{ marginBottom: '0.75rem', color: 'var(--text-muted)' }}>
                Selected: {selectedProduct.name} — price ${selectedProduct.price}, stock {selectedProduct.stockCount}
              </div>
            )}
            <button className="btn btn-primary" disabled={placing}>
              {placing ? 'Placing...' : 'Place Order'}
            </button>
          </form>
          {error && <div className="error-text">{error}</div>}
        </div>

        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h3>Order History (Read Replica)</h3>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '1rem' }}>
            <select
              className="btn-outline"
              style={{
                padding: '0.65rem 1rem',
                textAlign: 'left',
                justifyContent: 'flex-start',
                flex: 1,
              }}
              onChange={(e) => setForm({ ...form, userId: e.target.value })}
              value={form.userId}
            >
              <option value="">Select User ID</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.email} (#{u.id})</option>
              ))}
            </select>
            <button
              className="btn btn-outline"
              disabled={historyLoading}
              onClick={() => loadHistory(form.userId)}
            >
              {historyLoading ? 'Fetching...' : 'Load History'}
            </button>
            {history && (
              <div className="source-chip">
                <span className="dot"></span>
                <span>{history.source}</span>
              </div>
            )}
          </div>
          <div className="table-wrap">
            {historyLoading ? (
              <div className="empty">Loading history...</div>
            ) : history?.data?.length === 0 ? (
              <div className="empty">No orders for this user.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {history?.data.map((o: Order) => (
                    <tr key={o.orderId}>
                      <td>#{o.orderId}</td>
                      <td>${o.totalAmount}</td>
                      <td>{o.status}</td>
                      <td>{new Date(o.orderDate).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-outline" onClick={handleArchive}>
              Archive Old Orders
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};