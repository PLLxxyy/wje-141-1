const API_BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('token');
}

async function request(url: string, options: RequestInit = {}): Promise<any> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.reload();
    throw new Error('登录已过期');
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || '请求失败');
  }

  return data;
}

// Auth API
export const authAPI = {
  login: (username: string, password: string) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  register: (username: string, password: string) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
};

// Materials API
export const materialsAPI = {
  list: (search?: string, category?: string) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    const query = params.toString();
    return request(`/materials${query ? `?${query}` : ''}`);
  },
  getCategories: () => request('/materials/categories'),
  getById: (id: number) => request(`/materials/${id}`),
  update: (id: number, data: { name: string; model?: string; category: string; location?: string }) =>
    request(`/materials/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

// Inventory API
export const inventoryAPI = {
  stockIn: (data: { material_id: number; quantity: number; supplier?: string; purchase_date?: string }) =>
    request('/inventory/stock-in', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  stockOut: (data: { material_id: number; quantity: number; receiver?: string }) =>
    request('/inventory/stock-out', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  stockCheck: (data: { material_id: number; actual_quantity: number; location?: string }) =>
    request('/inventory/stock-check', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  recentChecks: () => request('/inventory/stock-check/recent'),
};

// Logs API
export const logsAPI = {
  list: (type?: string, limit?: number) => {
    const params = new URLSearchParams();
    if (type) params.set('type', type);
    if (limit) params.set('limit', String(limit));
    const query = params.toString();
    return request(`/logs${query ? `?${query}` : ''}`);
  },
};
