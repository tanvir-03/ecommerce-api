import { useState, useEffect } from 'react';
import { api, type User } from '@/api';

export const UsersPage = ({ notify }: { notify: (m: string, t?: 'success' | 'error') => void }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reg, setReg] = useState<{ email: string; password: string; region: 'US' | 'EU' }>({ email: '', password: '', region: 'US' });
  const [regLoading, setRegLoading] = useState(false);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await api.users.list();
      setUsers(data ?? []);
    } catch (e: any) {
      setError(e.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegLoading(true);
    setError(null);
    try {
      await api.users.register(reg);
      notify('User registered successfully', 'success');
      setReg({ email: '', password: '', region: 'US' });
      await loadUsers();
    } catch (e: any) {
      setError(e.message || 'Registration failed');
    } finally {
      setRegLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await api.users.delete(id);
      notify('User deleted', 'success');
      await loadUsers();
    } catch (e: any) {
      setError(e.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Users</h1>
        <p>Manage customer accounts and their regions (sharding).</p>
      </div>

      <div className="grid">
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h3>Register New User</h3>
          <form className="form" onSubmit={handleRegister}>
            <div className="form-row">
              <div className="field">
                <label>Email</label>
                <input
                  required
                  type="email"
                  value={reg.email}
                  onChange={(e) => setReg({ ...reg, email: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Password</label>
                <input
                  required
                  type="password"
                  value={reg.password}
                  onChange={(e) => setReg({ ...reg, password: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Region</label>
                <select
                  value={reg.region}
                  onChange={(e) => setReg({ ...reg, region: e.target.value as 'US' | 'EU' })}
                >
                  <option value="US">US</option>
                  <option value="EU">EU</option>
                </select>
              </div>
            </div>
            <button className="btn btn-primary" disabled={regLoading}>
              {regLoading ? 'Registering...' : 'Register User'}
            </button>
          </form>
          {error && <div className="error-text">{error}</div>}
        </div>

        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h3>All Users</h3>
          <div className="table-wrap">
            {loading ? (
              <div className="empty">Loading users...</div>
            ) : error ? (
              <div className="empty">{error}</div>
            ) : users.length === 0 ? (
              <div className="empty">No users found. Register one above.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Email</th>
                    <th>Region</th>
                    <th>Role</th>
                    <th>Total Spent</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>#{u.id}</td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`badge badge-${u.region === 'US' ? 'primary' : 'success'}`}>
                          {u.region}
                        </span>
                      </td>
                      <td>{u.role}</td>
                      <td>${Number(u.totalSpent ?? 0).toFixed(2)}</td>
                      <td>
                        <button className="btn btn-outline btn-sm" onClick={() => handleDelete(u.id)}>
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
