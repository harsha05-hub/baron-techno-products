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
}
