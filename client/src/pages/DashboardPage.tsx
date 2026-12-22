import { useState, useEffect } from 'react';
import { api } from '@/api';

export const DashboardPage = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [users, products] = await Promise.all([
          api.users.list().catch(() => ({ data: [] })),
          api.products.list().catch(() => ({ data: [] })),
        ]);
        setStats({ users: users.data?.length ?? 0, products: products.data?.length ?? 0 });
      } catch {
        setStats({ users: 0, products: 0 });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of your e-commerce data.</p>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
        <div className="card">
          <div className="stat-label">Registered Users</div>
          <div className="stat">{loading ? '--' : stats?.users}</div>
        </div>
        <div className="card">
          <div className="stat-label">Products</div>
          <div className="stat">{loading ? '--' : stats?.products}</div>
        </div>
        <div className="card">
          <div className="stat-label">API Base</div>
          <div className="stat" style={{ fontSize: '1.1rem', color: 'var(--accent)' }}>localhost:3000</div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h3>Quick Actions</h3>
        <p>Use the navigation to manage users, products, and orders, or explore the database architecture concepts in the demo.</p>
      </div>
    </div>
  );
};
