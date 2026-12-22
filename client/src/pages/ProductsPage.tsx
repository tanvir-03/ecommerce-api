import { useState, useEffect } from 'react';
import { api, type Product } from '@/api';

export const ProductsPage = ({ notify }: { notify: (m: string, t?: 'success' | 'error') => void }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', price: '', stockCount: '' });
  const [creating, setCreating] = useState(false);
  const [trending, setTrending] = useState<{ executionTime: string; source: string; data: Product[] } | null>(
    null,
  );
  const [trendingLoading, setTrendingLoading] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.products.list();
      setProducts(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      await api.products.create({
        name: form.name,
        price: Number(form.price),
        stockCount: Number(form.stockCount),
      });
      notify('Product created', 'success');
      setForm({ name: '', price: '', stockCount: '' });
      await loadProducts();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.products.delete(id);
      notify('Product deleted', 'success');
      await loadProducts();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const loadTrending = async () => {
    setTrendingLoading(true);
    try {
      const result = await api.products.trending();
      setTrending(result);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setTrendingLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Products</h1>
        <p>Browse the product catalog and test the Redis cache with trending products.</p>
      </div>

      <div className="grid">
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h3>Add Product</h3>
          <form className="form" onSubmit={handleCreate}>
            <div className="form-row">
              <div className="field">
                <label>Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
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
              <div className="field">
                <label>Stock Count</label>
                <input
                  required
                  type="number"
                  min="0"
                  value={form.stockCount}
                  onChange={(e) => setForm({ ...form, stockCount: e.target.value })}
                />
              </div>
            </div>
            <button className="btn btn-primary" disabled={creating}>
              {creating ? 'Creating...' : 'Create Product'}
            </button>
          </form>
          {error && <div className="error-text">{error}</div>}
        </div>

        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h3>Trending Products (Cache Demo)</h3>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '1rem' }}>
            <button
              className="btn btn-outline"
              disabled={trendingLoading}
              onClick={loadTrending}
            >
              {trendingLoading ? 'Fetching...' : 'Refresh Trending'}
            </button>
            {trending && (
              <div className="source-chip">
                <span className="dot"></span>
                <span>{trending.source}</span>
                <span>· {trending.executionTime}</span>
              </div>
            )}
          </div>
          <div className="table-wrap">
            {trendingLoading ? (
              <div className="empty">Loading trending...</div>
            ) : trending?.data?.length === 0 ? (
              <div className="empty">No trending products.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {trending?.data.map((p: Product) => (
                    <tr key={p.id}>
                      <td>#{p.id}</td>
                      <td>{p.name}</td>
                      <td>${p.price}</td>
                      <td>{p.stockCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h3>All Products</h3>
          <div className="table-wrap">
            {loading ? (
              <div className="empty">Loading products...</div>
            ) : products.length === 0 ? (
              <div className="empty">No products found. Add one above.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td>#{p.id}</td>
                      <td>{p.name}</td>
                      <td>${p.price}</td>
                      <td>{p.stockCount}</td>
                      <td>
                        <button className="btn btn-outline btn-sm" onClick={() => handleDelete(p.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
