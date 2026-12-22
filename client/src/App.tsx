import { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { DashboardPage } from './pages/DashboardPage';
import { UsersPage } from './pages/UsersPage';
import { ProductsPage } from './pages/ProductsPage';
import { OrdersPage } from './pages/OrdersPage';
import { DemoPage } from './pages/DemoPage';
import { api } from './api';

type Toast = { id: number; message: string; type: 'success' | 'error' };

const activeClass = 'active';

export const Navbar = ({ notify }: { notify: (m: string, t?: 'success' | 'error') => void }) => {
  return (
    <nav className="navbar">
      <div className="brand" onClick={() => notify('E-Commerce API UI', 'success')}>
        <span>E</span>commerce <span>API</span>
      </div>
      <div className="nav-links">
        <NavLink to="/" end className={({ isActive }) => (isActive ? activeClass : '')}>Dashboard</NavLink>
        <NavLink to="/users" className={({ isActive }) => (isActive ? activeClass : '')}>Users</NavLink>
        <NavLink to="/products" className={({ isActive }) => (isActive ? activeClass : '')}>Products</NavLink>
        <NavLink to="/orders" className={({ isActive }) => (isActive ? activeClass : '')}>Orders</NavLink>
        <NavLink to="/demo" className={({ isActive }) => (isActive ? activeClass : '')}>Architecture Demo</NavLink>
      </div>
    </nav>
  );
};

export const AppShell = ({ notify }: { notify: (m: string, t?: 'success' | 'error') => void }) => {
  return (
    <>
      <Navbar notify={notify} />
      <main className="main">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/users" element={<UsersPage notify={notify} />} />
          <Route path="/products" element={<ProductsPage notify={notify} />} />
          <Route path="/orders" element={<OrdersPage notify={notify} />} />
          <Route path="/demo" element={<DemoPage notify={notify} api={api} />} />
        </Routes>
      </main>
    </>
  );
};

export const App = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const notify = (message: string, type: Toast['type'] = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  };

  return (
    <BrowserRouter>
      <AppShell notify={notify} />
      <div className="toast-container">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="toast"
            style={{
              borderLeft: `4px solid ${t.type === 'success' ? 'var(--success)' : 'var(--danger)'}`,
              animationDelay: `${toasts.indexOf(t) * 0.1}s`,
            }}
          >
            {t.message}
          </div>
        ))}
      </div>
    </BrowserRouter>
  );
};
