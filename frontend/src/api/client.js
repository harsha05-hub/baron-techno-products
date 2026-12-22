const API_BASE = import.meta.env.VITE_API_BASE || ''

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })
  if (!res.ok) {
    let detail = `Request failed (${res.status})`
    try {
      const err = await res.json()
      if (err && err.detail) {
        detail = Array.isArray(err.detail)
          ? err.detail.map((d) => d.msg).join(', ')
          : String(err.detail)
      }
    } catch {
      // keep default message
    }
    throw new Error(detail)
  }
  return res.json()
}

export const api = {
  getSite: () => request('/api/site'),
  getHome: () => request('/api/home'),
  getAbout: () => request('/api/about'),
  getCategories: () => request('/api/categories'),
  getCategory: (slug) => request(`/api/categories/${encodeURIComponent(slug)}`),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v))
    })
    const s = qs.toString()
    return request(`/api/products${s ? `?${s}` : ''}`)
  },
  getSpares: (params = {}) => {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v))
    })
    const s = qs.toString()
    return request(`/api/spares${s ? `?${s}` : ''}`)
  },
  getGallery: (itemType) =>
    request(`/api/gallery${itemType && itemType !== 'all' ? `?item_type=${encodeURIComponent(itemType)}` : ''}`),
  getDownloads: () => request('/api/downloads'),
  getCaptcha: () => request('/api/captcha'),
  submitInquiry: (payload) =>
    request('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getChatSuggestions: () => request('/api/chat/suggestions'),
  sendChatMessage: (payload) =>
    request('/api/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createOrder: (payload) =>
    request('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
}

const ADMIN_TOKEN_KEY = 'btp_admin_token'

export const adminAuth = {
  getToken: () => localStorage.getItem(ADMIN_TOKEN_KEY) || '',
  setToken: (token) => localStorage.setItem(ADMIN_TOKEN_KEY, token),
  clear: () => localStorage.removeItem(ADMIN_TOKEN_KEY),
}

function adminReq(path, options = {}) {
  const token = adminAuth.getToken()
  return request(path, {
    ...options,
    headers: {
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })
}

export const adminApi = {
  login: (mobile, password) =>
    request('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ mobile, password }),
    }),
  me: () => adminReq('/api/admin/me'),
  overview: () => adminReq('/api/admin/overview'),
  uploadImage: (filename, dataBase64) =>
    adminReq('/api/admin/upload', {
      method: 'POST',
      body: JSON.stringify({ filename, data_base64: dataBase64 }),
    }),

  listInquiries: (status) =>
    adminReq(`/api/admin/inquiries${status && status !== 'All' ? `?status_filter=${encodeURIComponent(status)}` : ''}`),
  updateInquiry: (id, data) =>
    adminReq(`/api/admin/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteInquiry: (id) =>
    adminReq(`/api/admin/inquiries/${id}`, { method: 'DELETE' }),

  listOrders: (status) =>
    adminReq(`/api/admin/orders${status && status !== 'All' ? `?status_filter=${encodeURIComponent(status)}` : ''}`),
  updateOrder: (id, data) =>
    adminReq(`/api/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteOrder: (id) =>
    adminReq(`/api/admin/orders/${id}`, { method: 'DELETE' }),

  listProducts: () => adminReq('/api/admin/products'),
  createProduct: (data) =>
    adminReq('/api/admin/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id, data) =>
    adminReq(`/api/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProduct: (id) =>
    adminReq(`/api/admin/products/${id}`, { method: 'DELETE' }),

  listCategories: () => adminReq('/api/admin/categories'),
  updateCategory: (id, data) =>
    adminReq(`/api/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  listSpares: () => adminReq('/api/admin/spares'),
  createSpare: (data) =>
    adminReq('/api/admin/spares', { method: 'POST', body: JSON.stringify(data) }),
  updateSpare: (id, data) =>
    adminReq(`/api/admin/spares/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteSpare: (id) =>
    adminReq(`/api/admin/spares/${id}`, { method: 'DELETE' }),

  listGallery: () => adminReq('/api/admin/gallery'),
  createGallery: (data) =>
    adminReq('/api/admin/gallery', { method: 'POST', body: JSON.stringify(data) }),
  updateGallery: (id, data) =>
    adminReq(`/api/admin/gallery/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteGallery: (id) =>
    adminReq(`/api/admin/gallery/${id}`, { method: 'DELETE' }),

  listDownloads: () => adminReq('/api/admin/downloads'),
  createDownload: (data) =>
    adminReq('/api/admin/downloads', { method: 'POST', body: JSON.stringify(data) }),
  updateDownload: (id, data) =>
    adminReq(`/api/admin/downloads/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteDownload: (id) =>
    adminReq(`/api/admin/downloads/${id}`, { method: 'DELETE' }),

  listCertificates: () => adminReq('/api/admin/certificates'),
  createCertificate: (data) =>
    adminReq('/api/admin/certificates', { method: 'POST', body: JSON.stringify(data) }),
  updateCertificate: (id, data) =>
    adminReq(`/api/admin/certificates/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCertificate: (id) =>
    adminReq(`/api/admin/certificates/${id}`, { method: 'DELETE' }),

  getSettings: () => adminReq('/api/admin/settings'),
  updateSettings: (data) =>
    adminReq('/api/admin/settings', { method: 'PUT', body: JSON.stringify(data) }),
}
