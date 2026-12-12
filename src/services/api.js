const DEFAULT_PROD_API = 'https://tp-3-build-an-e-commerce-backend.onrender.com';
const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || (isLocalHost ? 'http://localhost:3000' : DEFAULT_PROD_API)
).replace(/\/+$/, '');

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

export async function loginUser(identifier, password) {
  const cleaned = (identifier || '').trim();
  // Allow entering username "admin" directly in addition to full email
  const email = cleaned.toLowerCase() === 'admin' ? 'admin@dztech.dz' : cleaned;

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

export async function updateProduct(productId, productData, token) {
  const res = await request(`/api/products/${productId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(productData),
  });
  return normalizeProduct(res.data);
}

export async function deleteProduct(productId, token) {
  const res = await request(`/api/products/${productId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return res;
}

export { API_BASE_URL };
