import { useState } from 'react';
import { api } from '@/api';

export const DemoPage = ({ notify, api: apiInst }: { notify: (m: string, t?: 'success' | 'error') => void; api: typeof api }) => {
  const [shard, setShard] = useState<{ source: string; data: any[] } | null>(null);
  const [shardLoading, setShardLoading] = useState(false);
  const [region, setRegion] = useState('US');
  const [insertForm, setInsertForm] = useState<{ email: string; region: 'US' | 'EU' }>({ email: '', region: 'US' });
  const [inserting, setInserting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadShard = async () => {
    setShardLoading(true);
    setError(null);
    try {
      const result = await apiInst.users.getShard(region);
      setShard(result);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setShardLoading(false);
    }
  };

  const handleInsertShard = async (e: React.FormEvent) => {
    e.preventDefault();
    setInserting(true);
    setError(null);
    try {
      await apiInst.users.insertShard(insertForm);
      notify(`Inserted into ${insertForm.region} shard`, 'success');
      setInsertForm({ email: '', region: 'US' });
      await loadShard();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setInserting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Architecture Demo</h1>
        <p>Demonstrate database sharding (US vs EU physical isolation) and read-replica routing.</p>
      </div>

      <div className="grid">
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h3>Shard Insert</h3>
          <form className="form" onSubmit={handleInsertShard}>
            <div className="form-row">
              <div className="field">
                <label>Email</label>
                <input
                  required
                  type="email"
                  value={insertForm.email}
                  onChange={(e) => setInsertForm({ ...insertForm, email: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Region</label>
                <select
                  value={insertForm.region}
                  onChange={(e) => setInsertForm({ ...insertForm, region: e.target.value as 'US' | 'EU' })}
                >
                  <option value="US">US (shop_us)</option>
                  <option value="EU">EU (shop_eu)</option>
                </select>
              </div>
            </div>
            <button className="btn btn-primary" disabled={inserting}>
              {inserting ? 'Inserting...' : 'Insert into Shard'}
            </button>
          </form>
          {error && <div className="error-text">{error}</div>}
        </div>

        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h3>Verify Shard Isolation</h3>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <button
              className={`btn ${region === 'US' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setRegion('US')}
            >
              US Shard
            </button>
            <button
              className={`btn ${region === 'EU' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setRegion('EU')}
            >
              EU Shard
            </button>
          </div>
          <div style={{ marginBottom: '0.5rem' }}>
            <button
              className="btn btn-outline"
              disabled={shardLoading}
              onClick={loadShard}
            >
              {shardLoading ? 'Loading...' : 'Load Shard Users'}
            </button>
          </div>
          <div className="table-wrap">
            {shardLoading ? (
              <div className="empty">Loading...</div>
            ) : shard?.data?.length === 0 ? (
              <div className="empty">No users in this shard.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Email</th>
                    <th>Source</th>
                  </tr>
                </thead>
                <tbody>
                  {shard?.data.map((u: any) => (
                    <tr key={u.id}>
                      <td>#{u.id}</td>
                      <td>{u.email}</td>
                      <td>{shard.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h3>Concepts</h3>
          <ul style={{ listStyle: 'disc', paddingLeft: '1.25rem', color: 'var(--muted)', lineHeight: '1.8' }}>
            <li><strong>Primary / Replica:</strong> Writes go to Primary (port 5434); order history reads from Replica (port 5435).</li>
            <li><strong>Redis Cache:</strong> Trending products are cached; repeat requests return near-instantly.</li>
            <li><strong>Sharding:</strong> Users are routed to <code>shop_us</code> or <code>shop_eu</code> based on region.</li>
            <li><strong>Denormalization:</strong> <code>totalSpent</code> on Users is updated during checkout to avoid joins.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
