import React, { useState } from 'react'
import { CheckCircle2, ShoppingBag, X } from 'lucide-react'
import { api } from '../api/client.js'

export default function OrderModal({ product, onClose }) {
  const [form, setForm] = useState({
    quantity: 1,
    customer_name: '',
    phone: '',
    email: '',
    address: '',
    notes: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [created, setCreated] = useState(null)

  if (!product) return null

  const onChange = (e) => {
    const val = e.target.name === 'quantity' ? Math.max(1, Number(e.target.value) || 1) : e.target.value
    setForm((prev) => ({ ...prev, [e.target.name]: val }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const res = await api.createOrder({
        product_id: product.id || null,
        product_name: product.name,
        model_code: product.model_code || '',
        ...form,
      })
      setCreated(res)
    } catch (err) {
      setError(err.message || 'Could not place order. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="lightbox-overlay" onClick={onClose}>
      <div
        className="order-modal"
        role="dialog"
        aria-label="Place Online Order"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="order-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShoppingBag size={20} />
            <div>
              <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: '1rem' }}>
                Order Online
              </div>
              <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>
                {product.name} {product.model_code ? `(${product.model_code})` : ''}
              </div>
            </div>
          </div>
          <button type="button" className="ai-icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="order-modal-body">
          {created ? (
            <div style={{ textAlign: 'center', padding: '18px 8px' }}>
              <CheckCircle2 size={46} color="#10b981" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ marginBottom: 6 }}>Order Request Received!</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: 14 }}>
                Order Reference: <strong style={{ color: 'var(--navy)' }}>{created.order_ref}</strong>
              </p>
              <p style={{ fontSize: '0.9rem', marginBottom: 20 }}>
                Our Baron Techno Products team will call you at <strong>{created.phone}</strong> to
                confirm pricing, delivery, and installation.
              </p>
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit}>
              {error && <div className="alert-error">{error}</div>}
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="ord-name">Full Name *</label>
                  <input
                    id="ord-name"
                    name="customer_name"
                    className="form-control"
                    value={form.customer_name}
                    onChange={onChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="ord-phone">Mobile Number *</label>
                  <input
                    id="ord-phone"
                    name="phone"
                    type="tel"
                    className="form-control"
                    value={form.phone}
                    onChange={onChange}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="ord-email">Email</label>
                  <input
                    id="ord-email"
                    name="email"
                    type="email"
                    className="form-control"
                    value={form.email}
                    onChange={onChange}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="ord-qty">Quantity *</label>
                  <input
                    id="ord-qty"
                    name="quantity"
                    type="number"
                    min="1"
                    max="500"
                    className="form-control"
                    value={form.quantity}
                    onChange={onChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="ord-addr">Delivery / Installation Address *</label>
                <textarea
                  id="ord-addr"
                  name="address"
                  rows={2}
                  className="form-control"
                  value={form.address}
                  onChange={onChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="ord-notes">Notes (TDS, Capacity, Timing)</label>
                <input
                  id="ord-notes"
                  name="notes"
                  className="form-control"
                  placeholder="Optional details..."
                  value={form.notes}
                  onChange={onChange}
                />
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 6 }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-accent" disabled={submitting}>
                  {submitting ? 'Placing Order...' : 'Confirm Order Request'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
