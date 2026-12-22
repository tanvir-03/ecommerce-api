const API_BASE = import.meta.env.VITE_API_BASE || '';

async function request<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(body.error || `Request failed (${res.status})`);
  }

  return body;
}

export type User = {
  id: number;
  email: string;
  region: string;
  role: string;
  totalSpent: number;
  createdAt: string;
};

export type Product = {
  id: number;
  name: string;
  price: number;
  stockCount: number;
  createdAt: string;
};

export type Order = {
  id: number;
  userId: number;
  productId: number;
  quantity: number;
  price: number;
  totalAmount: number;
  orderDate: string;
};

export const api = {
  users: {
    register: (body: { email: string; password: string; region: string }) =>
      request('/api/users/register', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    login: (body: { email: string; password: string }) =>
      request('/api/users/login', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    list: () => request<{ data: User[] }>('/api/users/'),
    get: (id: number) => request<{ data: User }>(`/api/users/${id}`),
    update: (id: number, body: { email?: string; role?: string; region?: string; password?: string }) =>
      request<{ message: string; data: User }>(`/api/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      }),
    delete: (id: number) => request<{ message: string }>(`/api/users/${id}`, {
      method: 'DELETE',
    }),
    insertShard: (body: { email: string; region: string }) =>
      request('/api/users/shard/insert', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    getShard: (region: string) =>
      request<{ source: string; data: User[] }>(`/api/users/shard/${region}`),
  },
  products: {
    list: () => request<{ data: Product[] }>('/api/products/'),
    get: (id: number) => request<{ data: Product }>(`/api/products/${id}`),
    create: (body: { name: string; price: number; stockCount: number }) =>
      request<{ message: string; data: Product }>('/api/products/', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    update: (id: number, body: { name: string; price: number; stockCount: number }) =>
      request<{ message: string; data: Product }>(`/api/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      }),
    delete: (id: number) => request<{ message: string }>(`/api/products/${id}`, {
      method: 'DELETE',
    }),
    trending: () =>
      request<{ executionTime: string; source: string; data: Product[] }>(
        '/api/products/trending',
      ),
  },
  orders: {
    place: (body: { userId: number; productId: number; quantity: number; price: number }) =>
      request<{ message: string; result: any }>('/api/orders/', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    history: (userId: number) =>
      request<{ source: string; data: Order[] }>(`/api/orders/history/${userId}`),
    archive: () =>
      request<{ message: string }>('/api/orders/archive', {
        method: 'POST',
      }),
  },
};
