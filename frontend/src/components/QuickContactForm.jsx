import React, { useState } from 'react'
import { api } from '../api/client.js'

export default function QuickContactForm({ defaultService = '', title = 'Quick Contact' }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    service: defaultService,
    message: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState(null)

  const onChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setStatus(null)
    try {
      await api.submitInquiry({ ...form, source: 'quick' })
      setStatus({ type: 'success', text: 'Thank you! Your inquiry has been received.' })
      setForm({ name: '', email: '', phone: '', service: defaultService, message: '' })
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Could not send inquiry.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="sidebar-box">
      <h4>{title}</h4>
      {status && (
        <div className={status.type === 'success' ? 'alert-success' : 'alert-error'}>
          {status.text}
        </div>
      )}
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <input
            type="text"
            name="name"
            className="form-control"
            placeholder="Your Name *"
            value={form.name}
            onChange={onChange}
            required
          />
        </div>
        <div className="form-group">
          <input
            type="email"
            name="email"
            className="form-control"
            placeholder="Your Email *"
            value={form.email}
            onChange={onChange}
            required
          />
        </div>
        <div className="form-group">
          <input
            type="tel"
            name="phone"
            className="form-control"
            placeholder="Phone Number"
            value={form.phone}
            onChange={onChange}
          />
        </div>
        <div className="form-group">
          <input
            type="text"
            name="service"
            className="form-control"
            placeholder="Product / Interest"
            value={form.service}
            onChange={onChange}
          />
        </div>
        <div className="form-group">
          <textarea
            name="message"
            className="form-control"
            placeholder="Your Message *"
            rows={3}
            value={form.message}
            onChange={onChange}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
          {submitting ? 'Sending...' : 'Send Inquiry'}
        </button>
      </form>
    </div>
  )
}
