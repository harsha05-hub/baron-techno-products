import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Award,
  Box,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Settings,
  ShoppingBag,
  Trash2,
  Wrench,
  X,
} from 'lucide-react'
import { adminApi } from '../../api/client.js'
import AdminImageInput from '../../components/AdminImageInput.jsx'

const NAV_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'inquiries', label: 'Customer Queries', icon: MessageSquareText },
  { id: 'orders', label: 'Online Orders', icon: ShoppingBag },
  { id: 'products', label: 'Products & Photos', icon: Box },
  { id: 'categories', label: 'Categories & Banners', icon: Layers },
  { id: 'spares', label: 'Spare Parts', icon: Wrench },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'downloads', label: 'Downloads', icon: Download },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'settings', label: 'Site Settings', icon: Settings },
]

const INQUIRY_STATUSES = ['All', 'New', 'In Progress', 'Resolved', 'Closed']
const ORDER_STATUSES = ['All', 'Pending', 'Confirmed', 'Dispatched', 'Delivered', 'Cancelled']

function fmtDate(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export default function AdminDashboard({ admin, onLogout, onSiteUpdated }) {
  const [tab, setTab] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [busy, setBusy] = useState(false)

  const [overview, setOverview] = useState(null)
  const [inquiries, setInquiries] = useState([])
  const [inqFilter, setInqFilter] = useState('All')
  const [orders, setOrders] = useState([])
  const [ordFilter, setOrdFilter] = useState('All')
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [spares, setSpares] = useState([])
  const [gallery, setGallery] = useState([])
  const [downloads, setDownloads] = useState([])
  const [certs, setCerts] = useState([])
  const [settings, setSettings] = useState(null)

  const [modal, setModal] = useState(null) // { kind, item }

  const notify = (type, text) => {
    setToast({ type, text })
    setTimeout(() => setToast(null), 3600)
  }

  const loadAll = useCallback(async () => {
    setBusy(true)
    try {
      const [ov, inq, ord, prods, cats, sp, gal, dls, cts, st] = await Promise.all([
        adminApi.overview(),
        adminApi.listInquiries(inqFilter),
        adminApi.listOrders(ordFilter),
        adminApi.listProducts(),
        adminApi.listCategories(),
        adminApi.listSpares(),
        adminApi.listGallery(),
        adminApi.listDownloads(),
        adminApi.listCertificates(),
        adminApi.getSettings(),
      ])
      setOverview(ov)
      setInquiries(inq)
      setOrders(ord)
      setProducts(prods)
      setCategories(cats)
      setSpares(sp)
      setGallery(gal)
      setDownloads(dls)
      setCerts(cts)
      setSettings(st)
    } catch (err) {
      if (String(err.message).toLowerCase().includes('session') || String(err.message).includes('401')) {
        onLogout()
      } else {
        notify('error', err.message || 'Failed to load admin data.')
      }
    } finally {
      setBusy(false)
    }
  }, [inqFilter, ordFilter, onLogout])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  const switchTab = (id) => {
    setTab(id)
    setSidebarOpen(false)
  }

  const refreshPublic = () => {
    if (onSiteUpdated) onSiteUpdated()
  }

  // ==================== HANDLERS ====================
  const handleInquiryUpdate = async (id, patch) => {
    try {
      await adminApi.updateInquiry(id, patch)
      notify('success', 'Customer query updated.')
      loadAll()
    } catch (err) {
      notify('error', err.message)
    }
  }

  const handleInquiryDelete = async (id) => {
    if (!window.confirm('Delete this customer query?')) return
    try {
      await adminApi.deleteInquiry(id)
      notify('success', 'Query deleted.')
      loadAll()
    } catch (err) {
      notify('error', err.message)
    }
  }

  const handleOrderUpdate = async (id, patch) => {
    try {
      await adminApi.updateOrder(id, patch)
      notify('success', 'Order updated.')
      loadAll()
    } catch (err) {
      notify('error', err.message)
    }
  }

  const handleOrderDelete = async (id) => {
    if (!window.confirm('Delete this order?')) return
    try {
      await adminApi.deleteOrder(id)
      notify('success', 'Order deleted.')
      loadAll()
    } catch (err) {
      notify('error', err.message)
    }
  }

  const handleDelete = async (kind, id, label) => {
    if (!window.confirm(`Delete "${label}"?`)) return
    try {
      if (kind === 'product') await adminApi.deleteProduct(id)
      if (kind === 'spare') await adminApi.deleteSpare(id)
      if (kind === 'gallery') await adminApi.deleteGallery(id)
      if (kind === 'download') await adminApi.deleteDownload(id)
      if (kind === 'certificate') await adminApi.deleteCertificate(id)
      notify('success', 'Deleted successfully.')
      await loadAll()
      refreshPublic()
    } catch (err) {
      notify('error', err.message)
    }
  }

  const handleSaveSettings = async (e) => {
    e.preventDefault()
    try {
      const updated = await adminApi.updateSettings(settings)
      setSettings(updated)
      notify('success', 'Website settings saved! Changes are live.')
      refreshPublic()
    } catch (err) {
      notify('error', err.message)
    }
  }

  const stats = overview?.stats || {}

  return (
    <div className="adm-shell">
      <aside className={`adm-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="adm-brand">
          <div className="adm-brand-title">BARON ADMIN</div>
          <div className="adm-brand-sub">{admin?.mobile}</div>
        </div>

        <nav className="adm-nav">
          {NAV_TABS.map((item) => {
            const Icon = item.icon
            const badge =
              item.id === 'inquiries' && stats.new_inquiries > 0
                ? stats.new_inquiries
                : item.id === 'orders' && stats.pending_orders > 0
                ? stats.pending_orders
                : 0
            return (
              <button
                key={item.id}
                type="button"
                className={`adm-nav-btn ${tab === item.id ? 'active' : ''}`}
                onClick={() => switchTab(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {badge > 0 && <span className="adm-nav-badge">{badge}</span>}
              </button>
            )
          })}
        </nav>

        <div className="adm-sidebar-footer">
          <Link to="/" className="adm-nav-btn">
            <ExternalLink size={16} />
            <span>View Live Website</span>
          </Link>
          <button type="button" className="adm-nav-btn danger" onClick={onLogout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="adm-main">
        <header className="adm-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="adm-menu-btn"
              onClick={() => setSidebarOpen((p) => !p)}
              aria-label="Toggle sidebar"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h2>{NAV_TABS.find((t) => t.id === tab)?.label}</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={loadAll}
              disabled={busy}
            >
              <RefreshCw size={14} /> {busy ? 'Refreshing...' : 'Refresh'}
            </button>
            <Link to="/" className="btn btn-primary btn-sm">
              Live Site <ExternalLink size={13} />
            </Link>
          </div>
        </header>

        {toast && (
          <div className={toast.type === 'success' ? 'adm-toast success' : 'adm-toast error'}>
            {toast.text}
          </div>
        )}

        <div className="adm-content">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <>
              <div className="adm-stats-grid">
                {[
                  { label: 'Total Queries', val: stats.total_inquiries ?? 0, sub: `${stats.new_inquiries ?? 0} New`, tab: 'inquiries' },
                  { label: 'Online Orders', val: stats.total_orders ?? 0, sub: `${stats.pending_orders ?? 0} Pending`, tab: 'orders' },
                  { label: 'Products', val: stats.total_products ?? 0, sub: `${stats.total_categories ?? 0} Categories`, tab: 'products' },
                  { label: 'Spare Parts', val: stats.total_spares ?? 0, sub: `${stats.total_gallery ?? 0} Gallery Photos`, tab: 'spares' },
                ].map((c) => (
                  <button key={c.label} type="button" className="adm-stat-card" onClick={() => setTab(c.tab)}>
                    <div className="adm-stat-label">{c.label}</div>
                    <div className="adm-stat-num">{c.val}</div>
                    <div className="adm-stat-sub">{c.sub}</div>
                  </button>
                ))}
              </div>

              <div className="adm-two-col">
                <div className="adm-card">
                  <div className="adm-card-head">
                    <h3>Recent Customer Queries</h3>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setTab('inquiries')}>
                      View All
                    </button>
                  </div>
                  {!overview?.recent_inquiries?.length ? (
                    <p className="adm-empty">No customer queries yet.</p>
                  ) : (
                    overview.recent_inquiries.map((q) => (
                      <div key={q.id} className="adm-list-row">
                        <div>
                          <strong>{q.name}</strong> · <span style={{ color: '#64748b' }}>{q.service || 'General'}</span>
                          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{q.phone || q.email} · {fmtDate(q.created_at)}</div>
                        </div>
                        <span className={`adm-status s-${(q.status || 'new').toLowerCase().replace(/\s+/g, '-')}`}>
                          {q.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <div className="adm-card">
                  <div className="adm-card-head">
                    <h3>Recent Online Orders</h3>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setTab('orders')}>
                      View All
                    </button>
                  </div>
                  {!overview?.recent_orders?.length ? (
                    <p className="adm-empty">No online orders yet.</p>
                  ) : (
                    overview.recent_orders.map((o) => (
                      <div key={o.id} className="adm-list-row">
                        <div>
                          <strong>{o.order_ref}</strong> — {o.product_name} × {o.quantity}
                          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{o.customer_name} · {o.phone}</div>
                        </div>
                        <span className={`adm-status s-${o.status.toLowerCase()}`}>{o.status}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}

          {/* CUSTOMER QUERIES */}
          {tab === 'inquiries' && (
            <div className="adm-card">
              <div className="adm-card-head">
                <h3>All Customer Queries ({inquiries.length})</h3>
                <div className="filter-tabs" style={{ margin: 0 }}>
                  {INQUIRY_STATUSES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`filter-tab ${inqFilter === st ? 'active' : ''}`}
                      style={{ padding: '6px 13px', fontSize: '0.75rem' }}
                      onClick={() => setInqFilter(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {!inquiries.length ? (
                <p className="adm-empty">No customer queries found.</p>
              ) : (
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Interest &amp; Message</th>
                        <th>Status</th>
                        <th>Admin Note</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inquiries.map((q) => (
                        <tr key={q.id}>
                          <td>
                            <strong>{q.name}</strong>
                            <div className="adm-muted">{q.email}</div>
                            {q.phone && (
                              <div className="adm-muted">
                                <a href={`tel:${q.phone}`}>{q.phone}</a>
                              </div>
                            )}
                            <div className="adm-muted" style={{ fontSize: '0.74rem' }}>{fmtDate(q.created_at)}</div>
                          </td>
                          <td style={{ maxWidth: 320 }}>
                            {q.service && <span className="type-tag">{q.service}</span>}
                            <div style={{ marginTop: 4, fontSize: '0.88rem' }}>{q.message}</div>
                          </td>
                          <td>
                            <select
                              className="form-control"
                              style={{ minWidth: 130, padding: '6px 8px' }}
                              value={q.status || 'New'}
                              onChange={(e) => handleInquiryUpdate(q.id, { status: e.target.value })}
                            >
                              {INQUIRY_STATUSES.filter((s) => s !== 'All').map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </td>
                          <td style={{ minWidth: 180 }}>
                            <NoteEditor
                              initial={q.admin_note}
                              onSave={(note) => handleInquiryUpdate(q.id, { admin_note: note })}
                            />
                          </td>
                          <td>
                            <button
                              type="button"
                              className="adm-icon-danger"
                              onClick={() => handleInquiryDelete(q.id)}
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ONLINE ORDERS */}
          {tab === 'orders' && (
            <div className="adm-card">
              <div className="adm-card-head">
                <h3>Online Orders ({orders.length})</h3>
                <div className="filter-tabs" style={{ margin: 0 }}>
                  {ORDER_STATUSES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`filter-tab ${ordFilter === st ? 'active' : ''}`}
                      style={{ padding: '6px 13px', fontSize: '0.75rem' }}
                      onClick={() => setOrdFilter(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {!orders.length ? (
                <p className="adm-empty">No online orders yet. Customers can order directly from the Shop or Product pages.</p>
              ) : (
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Ref &amp; Product</th>
                        <th>Customer &amp; Delivery Address</th>
                        <th>Status</th>
                        <th>Admin Note</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((o) => (
                        <tr key={o.id}>
                          <td>
                            <strong style={{ color: 'var(--teal-dark)' }}>{o.order_ref}</strong>
                            <div style={{ fontWeight: 600 }}>{o.product_name} {o.model_code ? `(${o.model_code})` : ''}</div>
                            <div className="adm-muted">Qty: {o.quantity} · {fmtDate(o.created_at)}</div>
                          </td>
                          <td style={{ maxWidth: 300 }}>
                            <strong>{o.customer_name}</strong> · <a href={`tel:${o.phone}`}>{o.phone}</a>
                            {o.email && <div className="adm-muted">{o.email}</div>}
                            <div style={{ fontSize: '0.84rem', marginTop: 4 }}>{o.address}</div>
                            {o.notes && <div className="adm-muted">Note: {o.notes}</div>}
                          </td>
                          <td>
                            <select
                              className="form-control"
                              style={{ minWidth: 130, padding: '6px 8px' }}
                              value={o.status}
                              onChange={(e) => handleOrderUpdate(o.id, { status: e.target.value })}
                            >
                              {ORDER_STATUSES.filter((s) => s !== 'All').map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </td>
                          <td style={{ minWidth: 180 }}>
                            <NoteEditor
                              initial={o.admin_note}
                              onSave={(note) => handleOrderUpdate(o.id, { admin_note: note })}
                            />
                          </td>
                          <td>
                            <button
                              type="button"
                              className="adm-icon-danger"
                              onClick={() => handleOrderDelete(o.id)}
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* PRODUCTS */}
          {tab === 'products' && (
            <div className="adm-card">
              <div className="adm-card-head">
                <h3>Products &amp; Photos ({products.length})</h3>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    setModal({
                      kind: 'product',
                      item: {
                        category_id: categories[0]?.id || 1,
                        name: '',
                        model_code: '',
                        description: '',
                        image_url: '',
                        specs: [],
                        brochure_url: '',
                        is_popular: false,
                        is_service_card: false,
                        is_shop_featured: false,
                        display_order: products.length + 1,
                      },
                    })
                  }
                >
                  <Plus size={15} /> Add Product
                </button>
              </div>
              <div className="adm-item-grid">
                {products.map((p) => (
                  <div key={p.id} className="adm-item-card">
                    <img src={p.image_url} alt={p.name} className="adm-item-img" onError={(e) => { e.currentTarget.style.opacity = 0.25 }} />
                    <div className="adm-item-body">
                      <span className="type-tag">{p.category_name}</span>
                      <h4>{p.name} {p.model_code ? `(${p.model_code})` : ''}</h4>
                      <div className="adm-item-actions">
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setModal({ kind: 'product', item: p })}>
                          <Pencil size={13} /> Edit
                        </button>
                        <button type="button" className="adm-icon-danger" onClick={() => handleDelete('product', p.id, p.name)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CATEGORIES */}
          {tab === 'categories' && (
            <div className="adm-card">
              <div className="adm-card-head">
                <h3>Product Categories &amp; Banners ({categories.length})</h3>
              </div>
              <div className="adm-item-grid">
                {categories.map((c) => (
                  <div key={c.id} className="adm-item-card">
                    <img src={c.hero_image} alt={c.name} className="adm-item-img" onError={(e) => { e.currentTarget.style.opacity = 0.25 }} />
                    <div className="adm-item-body">
                      <h4>{c.name}</h4>
                      <p className="adm-muted" style={{ margin: '0 0 10px' }}>{c.tagline}</p>
                      <div className="adm-item-actions">
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => setModal({ kind: 'category', item: c })}>
                          <Pencil size={13} /> Edit Category
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SPARE PARTS */}
          {tab === 'spares' && (
            <div className="adm-card">
              <div className="adm-card-head">
                <h3>RO Spare Parts ({spares.length})</h3>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    setModal({
                      kind: 'spare',
                      item: { name: '', group_name: 'Filters', image_url: '', description: '', display_order: spares.length + 1 },
                    })
                  }
                >
                  <Plus size={15} /> Add Spare Part
                </button>
              </div>
              <div className="adm-item-grid">
                {spares.map((s) => (
                  <div key={s.id} className="adm-item-card">
                    <img src={s.image_url} alt={s.name} className="adm-item-img" onError={(e) => { e.currentTarget.style.opacity = 0.25 }} />
                    <div className="adm-item-body">
                      <span className="type-tag">{s.group_name}</span>
                      <h4>{s.name}</h4>
                      <div className="adm-item-actions">
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setModal({ kind: 'spare', item: s })}>
                          <Pencil size={13} /> Edit
                        </button>
                        <button type="button" className="adm-icon-danger" onClick={() => handleDelete('spare', s.id, s.name)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GALLERY */}
          {tab === 'gallery' && (
            <div className="adm-card">
              <div className="adm-card-head">
                <h3>Gallery Photos ({gallery.length})</h3>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    setModal({
                      kind: 'gallery',
                      item: { title: '', item_type: 'product', image_url: '', display_order: gallery.length + 1 },
                    })
                  }
                >
                  <Plus size={15} /> Add Photo
                </button>
              </div>
              <div className="adm-item-grid">
                {gallery.map((g) => (
                  <div key={g.id} className="adm-item-card">
                    <img src={g.image_url} alt={g.title} className="adm-item-img" onError={(e) => { e.currentTarget.style.opacity = 0.25 }} />
                    <div className="adm-item-body">
                      <span className="type-tag">{g.item_type}</span>
                      <h4>{g.title}</h4>
                      <div className="adm-item-actions">
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setModal({ kind: 'gallery', item: g })}>
                          <Pencil size={13} /> Edit
                        </button>
                        <button type="button" className="adm-icon-danger" onClick={() => handleDelete('gallery', g.id, g.title)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DOWNLOADS */}
          {tab === 'downloads' && (
            <div className="adm-card">
              <div className="adm-card-head">
                <h3>Brochures &amp; Downloads ({downloads.length})</h3>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    setModal({
                      kind: 'download',
                      item: { title: '', category: 'Commercial RO', file_url: '', file_type: 'PDF', description: '', display_order: downloads.length + 1 },
                    })
                  }
                >
                  <Plus size={15} /> Add Download
                </button>
              </div>
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>URL</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {downloads.map((d) => (
                      <tr key={d.id}>
                        <td><strong>{d.title}</strong><div className="adm-muted">{d.description}</div></td>
                        <td><span className="type-tag">{d.category} • {d.file_type}</span></td>
                        <td style={{ maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          <a href={d.file_url} target="_blank" rel="noreferrer">{d.file_url}</a>
                        </td>
                        <td style={{ display: 'flex', gap: 6 }}>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => setModal({ kind: 'download', item: d })}>
                            <Pencil size={13} />
                          </button>
                          <button type="button" className="adm-icon-danger" onClick={() => handleDelete('download', d.id, d.title)}>
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CERTIFICATES */}
          {tab === 'certificates' && (
            <div className="adm-card">
              <div className="adm-card-head">
                <h3>Certificates ({certs.length})</h3>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    setModal({
                      kind: 'certificate',
                      item: { title: '', issuer: '', image_url: '', display_order: certs.length + 1 },
                    })
                  }
                >
                  <Plus size={15} /> Add Certificate
                </button>
              </div>
              <div className="adm-item-grid">
                {certs.map((c) => (
                  <div key={c.id} className="adm-item-card">
                    <img src={c.image_url} alt={c.title} className="adm-item-img" onError={(e) => { e.currentTarget.style.opacity = 0.25 }} />
                    <div className="adm-item-body">
                      <h4>{c.title}</h4>
                      <div className="adm-muted" style={{ marginBottom: 10 }}>{c.issuer}</div>
                      <div className="adm-item-actions">
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => setModal({ kind: 'certificate', item: c })}>
                          <Pencil size={13} /> Edit
                        </button>
                        <button type="button" className="adm-icon-danger" onClick={() => handleDelete('certificate', c.id, c.title)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SITE SETTINGS */}
          {tab === 'settings' && settings && (
            <form className="adm-card" onSubmit={handleSaveSettings}>
              <div className="adm-card-head">
                <h3>Website Content, Branding &amp; Contact Settings</h3>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Save size={15} /> Save All Changes
                </button>
              </div>

              <div className="adm-settings-grid">
                <AdminImageInput
                  label="Header Logo"
                  value={settings.logo_url}
                  onChange={(val) => setSettings((s) => ({ ...s, logo_url: val }))}
                />
                <AdminImageInput
                  label="Footer Logo"
                  value={settings.footer_logo_url}
                  onChange={(val) => setSettings((s) => ({ ...s, footer_logo_url: val }))}
                />
                <AdminImageInput
                  label="Home Hero Banner Image"
                  value={settings.hero_image_url}
                  onChange={(val) => setSettings((s) => ({ ...s, hero_image_url: val }))}
                />
                <AdminImageInput
                  label="Mid-Page Banner Image"
                  value={settings.mid_banner_bg_url}
                  onChange={(val) => setSettings((s) => ({ ...s, mid_banner_bg_url: val }))}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Company Name</label>
                  <input className="form-control" value={settings.company_name || ''} onChange={(e) => setSettings((s) => ({ ...s, company_name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Tagline / Certification</label>
                  <input className="form-control" value={settings.tagline || ''} onChange={(e) => setSettings((s) => ({ ...s, tagline: e.target.value }))} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Proprietor Name</label>
                  <input className="form-control" value={settings.proprietor || ''} onChange={(e) => setSettings((s) => ({ ...s, proprietor: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Business Hours</label>
                  <input className="form-control" value={settings.hours || ''} onChange={(e) => setSettings((s) => ({ ...s, hours: e.target.value }))} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Mobile Number (+91-...)</label>
                  <input className="form-control" value={settings.phone_mobile || ''} onChange={(e) => setSettings((s) => ({ ...s, phone_mobile: e.target.value, phone_mobile_display: e.target.value.replace(/\D/g, '').slice(-10) }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Office Number (+91-...)</label>
                  <input className="form-control" value={settings.phone_office || ''} onChange={(e) => setSettings((s) => ({ ...s, phone_office: e.target.value, phone_office_display: e.target.value.replace(/\D/g, '').slice(-10) }))} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Primary Email</label>
                  <input className="form-control" value={settings.email || ''} onChange={(e) => setSettings((s) => ({ ...s, email: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Alternate Email</label>
                  <input className="form-control" value={settings.email_alt || ''} onChange={(e) => setSettings((s) => ({ ...s, email_alt: e.target.value }))} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Contact Page Office Address</label>
                <textarea className="form-control" rows={2} value={settings.address || ''} onChange={(e) => setSettings((s) => ({ ...s, address: e.target.value }))} />
              </div>

              <div className="form-group">
                <label className="form-label">Footer Address</label>
                <textarea className="form-control" rows={2} value={settings.address_footer || ''} onChange={(e) => setSettings((s) => ({ ...s, address_footer: e.target.value }))} />
              </div>

              <div className="form-group">
                <label className="form-label">Footer Company Summary</label>
                <textarea className="form-control" rows={3} value={settings.footer_summary || ''} onChange={(e) => setSettings((s) => ({ ...s, footer_summary: e.target.value }))} />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Facebook URL</label>
                  <input className="form-control" value={settings.socials?.facebook || ''} onChange={(e) => setSettings((s) => ({ ...s, socials: { ...(s.socials || {}), facebook: e.target.value } }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Instagram URL</label>
                  <input className="form-control" value={settings.socials?.instagram || ''} onChange={(e) => setSettings((s) => ({ ...s, socials: { ...(s.socials || {}), instagram: e.target.value } }))} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Twitter URL</label>
                  <input className="form-control" value={settings.socials?.twitter || ''} onChange={(e) => setSettings((s) => ({ ...s, socials: { ...(s.socials || {}), twitter: e.target.value } }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">YouTube URL</label>
                  <input className="form-control" value={settings.socials?.youtube || ''} onChange={(e) => setSettings((s) => ({ ...s, socials: { ...(s.socials || {}), youtube: e.target.value } }))} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Google Maps Embed URL</label>
                <input className="form-control" value={settings.maps_embed_url || ''} onChange={(e) => setSettings((s) => ({ ...s, maps_embed_url: e.target.value }))} />
              </div>

              <button type="submit" className="btn btn-primary">
                <Save size={15} /> Save All Changes
              </button>
            </form>
          )}
        </div>
      </div>

      {modal && (
        <EditModal
          modal={modal}
          categories={categories}
          onClose={() => setModal(null)}
          onSaved={async () => {
            setModal(null)
            notify('success', 'Saved successfully! Live website updated.')
            await loadAll()
            refreshPublic()
          }}
          onError={(msg) => notify('error', msg)}
        />
      )}
    </div>
  )
}

function NoteEditor({ initial = '', onSave }) {
  const [val, setVal] = useState(initial || '')
  useEffect(() => { setVal(initial || '') }, [initial])
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      <input
        className="form-control"
        style={{ padding: '6px 8px', fontSize: '0.82rem' }}
        placeholder="Add note..."
        value={val}
        onChange={(e) => setVal(e.target.value)}
      />
      <button type="button" className="btn btn-outline btn-sm" onClick={() => onSave(val)} title="Save note">
        <Save size={13} />
      </button>
    </div>
  )
}

function EditModal({ modal, categories, onClose, onSaved, onError }) {
  const { kind, item } = modal
  const isNew = !item.id
  const [form, setForm] = useState(() => ({
    ...item,
    specsText: Array.isArray(item.specs) ? item.specs.join('\n') : '',
    featuresText: Array.isArray(item.features) ? item.features.join('\n') : '',
    specificationsText: Array.isArray(item.specifications) ? item.specifications.join('\n') : '',
    applicationsText: Array.isArray(item.applications) ? item.applications.join('\n') : '',
  }))
  const [saving, setSaving] = useState(false)

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const lines = (txt) => String(txt || '').split('\n').map((x) => x.trim()).filter(Boolean)

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (kind === 'product') {
        const body = {
          category_id: Number(form.category_id),
          name: form.name,
          model_code: form.model_code || '',
          description: form.description || '',
          image_url: form.image_url || '',
          specs: lines(form.specsText),
          brochure_url: form.brochure_url || '',
          is_popular: !!form.is_popular,
          is_service_card: !!form.is_service_card,
          is_shop_featured: !!form.is_shop_featured,
          display_order: Number(form.display_order) || 0,
        }
        if (isNew) await adminApi.createProduct(body)
        else await adminApi.updateProduct(item.id, body)
      } else if (kind === 'category') {
        await adminApi.updateCategory(item.id, {
          name: form.name,
          short_title: form.short_title,
          tagline: form.tagline,
          description: form.description,
          hero_image: form.hero_image,
          features: lines(form.featuresText),
          specifications: lines(form.specificationsText),
          applications: lines(form.applicationsText),
          brochure_url: form.brochure_url,
          brochure_label: form.brochure_label,
          show_in_nav: !!form.show_in_nav,
          show_in_footer: !!form.show_in_footer,
          is_new: !!form.is_new,
        })
      } else if (kind === 'spare') {
        const body = {
          name: form.name,
          group_name: form.group_name,
          image_url: form.image_url || '',
          description: form.description || '',
          display_order: Number(form.display_order) || 0,
        }
        if (isNew) await adminApi.createSpare(body)
        else await adminApi.updateSpare(item.id, body)
      } else if (kind === 'gallery') {
        const body = {
          title: form.title,
          item_type: form.item_type,
          image_url: form.image_url,
          display_order: Number(form.display_order) || 0,
        }
        if (isNew) await adminApi.createGallery(body)
        else await adminApi.updateGallery(item.id, body)
      } else if (kind === 'download') {
        const body = {
          title: form.title,
          category: form.category,
          file_url: form.file_url,
          file_type: form.file_type,
          description: form.description || '',
          display_order: Number(form.display_order) || 0,
        }
        if (isNew) await adminApi.createDownload(body)
        else await adminApi.updateDownload(item.id, body)
      } else if (kind === 'certificate') {
        const body = {
          title: form.title,
          issuer: form.issuer || '',
          image_url: form.image_url,
          display_order: Number(form.display_order) || 0,
        }
        if (isNew) await adminApi.createCertificate(body)
        else await adminApi.updateCertificate(item.id, body)
      }
      onSaved()
    } catch (err) {
      onError(err.message || 'Save failed.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="lightbox-overlay" onClick={onClose}>
      <div className="order-modal" style={{ maxWidth: 640, maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <div className="order-modal-header">
          <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700 }}>
            {isNew ? 'Add' : 'Edit'} {kind.charAt(0).toUpperCase() + kind.slice(1)}
          </div>
          <button type="button" className="ai-icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form className="order-modal-body" onSubmit={submit}>
          {kind === 'product' && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Product Name *</label>
                  <input className="form-control" value={form.name || ''} onChange={(e) => set('name', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Model Code</label>
                  <input className="form-control" value={form.model_code || ''} onChange={(e) => set('model_code', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select className="form-control" value={form.category_id} onChange={(e) => set('category_id', e.target.value)}>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <AdminImageInput label="Product Picture" value={form.image_url} onChange={(val) => set('image_url', val)} />
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={3} value={form.description || ''} onChange={(e) => set('description', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Specs (one per line)</label>
                <textarea className="form-control" rows={3} value={form.specsText} onChange={(e) => set('specsText', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Brochure PDF URL</label>
                <input className="form-control" value={form.brochure_url || ''} onChange={(e) => set('brochure_url', e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginBottom: 14 }}>
                <label><input type="checkbox" checked={!!form.is_popular} onChange={(e) => set('is_popular', e.target.checked)} /> Popular Carousel</label>
                <label><input type="checkbox" checked={!!form.is_shop_featured} onChange={(e) => set('is_shop_featured', e.target.checked)} /> Shop Featured</label>
              </div>
            </>
          )}

          {kind === 'category' && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category Name *</label>
                  <input className="form-control" value={form.name || ''} onChange={(e) => set('name', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Short Title</label>
                  <input className="form-control" value={form.short_title || ''} onChange={(e) => set('short_title', e.target.value)} />
                </div>
              </div>
              <AdminImageInput label="Category Banner Picture" value={form.hero_image} onChange={(val) => set('hero_image', val)} />
              <div className="form-group">
                <label className="form-label">Tagline</label>
                <input className="form-control" value={form.tagline || ''} onChange={(e) => set('tagline', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={3} value={form.description || ''} onChange={(e) => set('description', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Features (one per line)</label>
                <textarea className="form-control" rows={3} value={form.featuresText} onChange={(e) => set('featuresText', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Specifications (one per line)</label>
                <textarea className="form-control" rows={3} value={form.specificationsText} onChange={(e) => set('specificationsText', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Applications (one per line)</label>
                <textarea className="form-control" rows={2} value={form.applicationsText} onChange={(e) => set('applicationsText', e.target.value)} />
              </div>
            </>
          )}

          {kind === 'spare' && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Part Name *</label>
                  <input className="form-control" value={form.name || ''} onChange={(e) => set('name', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Group *</label>
                  <input className="form-control" value={form.group_name || ''} onChange={(e) => set('group_name', e.target.value)} required />
                </div>
              </div>
              <AdminImageInput label="Spare Part Picture" value={form.image_url} onChange={(val) => set('image_url', val)} />
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={3} value={form.description || ''} onChange={(e) => set('description', e.target.value)} />
              </div>
            </>
          )}

          {kind === 'gallery' && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Title *</label>
                  <input className="form-control" value={form.title || ''} onChange={(e) => set('title', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Type *</label>
                  <select className="form-control" value={form.item_type || 'product'} onChange={(e) => set('item_type', e.target.value)}>
                    <option value="product">Product</option>
                    <option value="installation">Installation</option>
                  </select>
                </div>
              </div>
              <AdminImageInput label="Photo" value={form.image_url} onChange={(val) => set('image_url', val)} />
            </>
          )}

          {kind === 'download' && (
            <>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input className="form-control" value={form.title || ''} onChange={(e) => set('title', e.target.value)} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input className="form-control" value={form.category || ''} onChange={(e) => set('category', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">File Type</label>
                  <input className="form-control" value={form.file_type || 'PDF'} onChange={(e) => set('file_type', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">File URL *</label>
                <input className="form-control" value={form.file_url || ''} onChange={(e) => set('file_url', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={2} value={form.description || ''} onChange={(e) => set('description', e.target.value)} />
              </div>
            </>
          )}

          {kind === 'certificate' && (
            <>
              <div className="form-group">
                <label className="form-label">Certificate Title *</label>
                <input className="form-control" value={form.title || ''} onChange={(e) => set('title', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Issuer</label>
                <input className="form-control" value={form.issuer || ''} onChange={(e) => set('issuer', e.target.value)} />
              </div>
              <AdminImageInput label="Certificate Image" value={form.image_url} onChange={(val) => set('image_url', val)} />
            </>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              <Save size={14} /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
