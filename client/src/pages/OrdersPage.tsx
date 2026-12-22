import { useState } from 'react';
import { api, type Order } from '@/api';

export const OrdersPage = ({ notify }: { notify: (m: string, t?: 'success' | 'error') => void }) => {
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ userId: '', productId: '', quantity: '', price: '' });
  const [placing, setPlacing] = useState(false);
  const [history, setHistory] = useState<{ source: string; data: Order[] } | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);

  const handlePlace = async (e: React.FormEvent) => {
    e.preventDefault();
    setPlacing(true);
    setError(null);
    try {
      await api.orders.place({
        userId: Number(form.userId),
        productId: Number(form.productId),
        quantity: Number(form.quantity),
        price: Number(form.price),
      });
      notify('Order placed successfully', 'success');
      setForm({ userId: '', productId: '', quantity: '', price: '' });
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
                <label>User ID</label>
                <input
                  required
                  type="number"
                  value={form.userId}
                  onChange={(e) => setForm({ ...form, userId: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Product ID</label>
                <input
                  required
                  type="number"
                  value={form.productId}
                  onChange={(e) => setForm({ ...form, productId: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Quantity</label>
                <input
                  required
                  type="number"
                  min="1"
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
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>
            </div>
            <button className="btn btn-primary" disabled={placing}>
              {placing ? 'Placing...' : 'Place Order'}
            </button>
          </form>
          {error && <div className="error-text">{error}</div>}
        </div>

        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h3>Order History (Read Replica)</h3>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '1rem' }}>
            <input
              type="number"
              placeholder="User ID"
              className="btn-outline"
              style={{
                padding: '0.65rem 1rem',
                textAlign: 'left',
                justifyContent: 'flex-start',
                flex: 1,
              }}
              onChange={(e) => setForm({ ...form, userId: e.target.value })}
            />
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
                    <th>Product ID</th>
                    <th>Qty</th>
                    <th>Total</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {history?.data.map((o: Order) => (
                    <tr key={o.id}>
                      <td>#{o.id}</td>
                      <td>#{o.productId}</td>
                      <td>{o.quantity}</td>
                      <td>${o.totalAmount}</td>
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
