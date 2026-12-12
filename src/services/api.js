const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '');

const normalizeProduct = (p) => ({
  ...p,
  id: p.id || p._id,
  image: p.image || p.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
  rating: typeof p.rating === 'number' ? p.rating : 5.0,
  reviews: typeof p.reviews === 'number' ? p.reviews : 0,
  stock: typeof p.stock === 'number' ? p.stock : 0,
});

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const firstValidationError = Array.isArray(payload.errors) && payload.errors.length > 0
      ? payload.errors.map((e) => e.message).join(', ')
      : null;
    const error = new Error(firstValidationError || payload.message || `Erreur HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return payload;
}

export async function fetchProducts() {
  const res = await request('/api/products');
  const list = Array.isArray(res.data) ? res.data : [];
  return list.map(normalizeProduct);
}

export async function loginUser(email, password) {
  const res = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return res.data; // { token, user }
}

export async function registerUser(name, email, password) {
  const res = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  return res.data; // { user }
}

export async function fetchCurrentUser(token) {
  const res = await request('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data?.user;
}

export async function createProduct(productData, token) {
  const res = await request('/api/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(productData),
  });
  return normalizeProduct(res.data);
}

export { API_BASE_URL };
