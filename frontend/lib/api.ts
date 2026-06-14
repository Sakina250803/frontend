import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);

// ─── AUTH ────────────────────────────────────────────
export const authAPI = {
  register: (data: RegisterData) => api.post('/auth/register', data),
  login: (data: LoginData) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: Partial<User>) => api.put('/auth/profile', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put('/auth/change-password', data),
};

// ─── PRODUCTS ────────────────────────────────────────
export const productsAPI = {
  getAll: (params?: ProductParams) => api.get('/products', { params }),
  getFeatured: () => api.get('/products/featured'),
  getCategories: () => api.get('/products/categories'),
  getById: (id: string) => api.get(`/products/${id}`),
  addReview: (id: string, data: { rating: number; comment: string }) =>
    api.post(`/products/${id}/reviews`, data),
  // Admin
  create: (data: Partial<Product>) => api.post('/products', data),
  update: (id: string, data: Partial<Product>) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
};

// ─── ORDERS ──────────────────────────────────────────
export const ordersAPI = {
  create: (data: CreateOrderData) => api.post('/orders', data),
  getMyOrders: (params?: { page?: number; limit?: number }) =>
    api.get('/orders/my-orders', { params }),
  getById: (id: string) => api.get(`/orders/${id}`),
  // Admin
  getAll: (params?: OrderParams) => api.get('/orders', { params }),
  updateStatus: (id: string, data: UpdateOrderData) => api.put(`/orders/${id}/status`, data),
  getStats: () => api.get('/orders/admin/stats'),
};

// ─── ADMIN ───────────────────────────────────────────
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params?: { page?: number; search?: string; role?: string }) =>
    api.get('/admin/users', { params }),
  updateUser: (id: string, data: { isActive?: boolean; role?: string }) =>
    api.put(`/admin/users/${id}`, data),
  getInventory: () => api.get('/admin/inventory'),
};

// ─── TYPES ───────────────────────────────────────────
export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  phone?: string;
  address?: Address;
  isActive: boolean;
  createdAt: string;
}

export interface Address {
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  price: number;
  originalPrice?: number;
  category: string;
  brand?: string;
  thumbnail: string;
  images: { url: string; alt: string }[];
  stock: number;
  sku?: string;
  tags: string[];
  ratings: { average: number; count: number };
  reviews: Review[];
  isFeatured: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface Review {
  _id: string;
  user: string | User;
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  user: User | string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  subtotal: number;
  shippingCost: number;
  tax: number;
  discount: number;
  total: number;
  notes?: string;
  trackingNumber?: string;
  statusHistory: StatusHistory[];
  createdAt: string;
  deliveredAt?: string;
}

export interface OrderItem {
  product: string | Product;
  name: string;
  thumbnail: string;
  price: number;
  quantity: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface StatusHistory {
  status: string;
  note: string;
  changedAt: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface ProductParams {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  sort?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
}

export interface OrderParams {
  page?: number;
  limit?: number;
  status?: string;
  paymentStatus?: string;
  search?: string;
}

export interface CreateOrderData {
  items: { product: string; quantity: number }[];
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  notes?: string;
}

export interface UpdateOrderData {
  orderStatus?: string;
  paymentStatus?: string;
  trackingNumber?: string;
  note?: string;
}

export default api;
