import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, Mail, MapPin, Phone, RefreshCw } from 'lucide-react'
import { api } from '../api/client.js'

export default function ContactPage({ site, categories = [] }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    service: '',
    message: '',
    captcha_answer: '',
  })
  const [captcha, setCaptcha] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState(null)

  const loadCaptcha = () => {
    api
      .getCaptcha()
      .then((c) => setCaptcha(c))
      .catch(() => {})
  }

  useEffect(() => {
    loadCaptcha()
  }, [])

  const onChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setStatus(null)
    try {
      await api.submitInquiry({
        ...form,
        source: 'contact',
        captcha_token: captcha?.token || '',
      })
      setStatus({
        type: 'success',
        text: 'Thank you for contacting Baron Techno Products! Our team will respond shortly.',
      })
      setForm({
        name: '',
        email: '',
        phone: '',
        service: '',
        message: '',
        captcha_answer: '',
      })
      loadCaptcha()
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Could not submit inquiry.' })
      loadCaptcha()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Contact Us</h1>
          <div className="breadcrumb">
            <Link to="/">Home</Link> <span>/</span> <span>Contact Us</span>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="contact-grid">
            <div>
              <p className="section-eyebrow">Get A Quote</p>
              <h2 className="section-heading with-line">Send Us an Inquiry</h2>
              <p>
                Have a question about Domestic, Commercial, or Industrial RO Plants, Water Softeners,
                Controllers, or Spare Parts? Fill out the form below and we will get back to you promptly.
              </p>

              {status && (
                <div className={status.type === 'success' ? 'alert-success' : 'alert-error'}>
                  {status.text}
                </div>
              )}

              <form onSubmit={onSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="c-name">Name *</label>
                    <input
                      id="c-name"
                      type="text"
                      name="name"
                      className="form-control"
                      value={form.name}
                      onChange={onChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="c-email">Email *</label>
                    <input
                      id="c-email"
                      type="email"
                      name="email"
                      className="form-control"
                      value={form.email}
                      onChange={onChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="c-phone">Phone</label>
                    <input
                      id="c-phone"
                      type="tel"
                      name="phone"
                      className="form-control"
                      value={form.phone}
                      onChange={onChange}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="c-service">Interest of Service</label>
                    <select
                      id="c-service"
                      name="service"
                      className="form-control"
                      value={form.service}
                      onChange={onChange}
                    >
                      <option value="">-- Select Product / Service --</option>
                      {categories.map((cat) => (
                        <option key={cat.slug} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                      <option value="RO Spare Parts">RO Spare Parts</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="c-msg">Messages *</label>
                  <textarea
                    id="c-msg"
                    name="message"
                    className="form-control"
                    rows={5}
                    value={form.message}
                    onChange={onChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="c-cap">Verification — Enter Total *</label>
                  <div className="captcha-box">
                    <span className="captcha-question">{captcha?.question || '...'}</span>
                    <input
                      id="c-cap"
                      type="text"
                      name="captcha_answer"
                      className="form-control"
                      style={{ maxWidth: 120 }}
                      placeholder="Answer"
                      value={form.captcha_answer}
                      onChange={onChange}
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={loadCaptcha}
                      title="Refresh sum"
                    >
                      <RefreshCw size={14} />
                    </button>
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit'}
                </button>
              </form>
            </div>

            <div>
              <div className="sidebar-box" style={{ background: '#fff' }}>
                <h4 style={{ fontSize: '1.15rem' }}>Contact Details</h4>
                <p style={{ margin: '0 0 12px', fontWeight: 600 }}>
                  {site?.proprietor || 'Mr. Amarnath'} (Proprietor)
                </p>

                <div className="contact-info-item">
                  <span className="contact-icon-circle"><MapPin size={18} /></span>
                  <div>
                    <strong>Office Address</strong>
                    <div style={{ fontSize: '0.9rem', color: '#555' }}>
                      {site?.address ||
                        'Cottage No-1, Shop No: 6-7-88, 1st Floor, RP Road, Beside Kings Darbar, Near Bible House, Secunderabad - Hyderabad, 500003, Telangana, India.'}
                    </div>
                  </div>
                </div>

                <div className="contact-info-item">
                  <span className="contact-icon-circle"><Phone size={18} /></span>
                  <div>
                    <strong>Phone Numbers</strong>
                    <div style={{ fontSize: '0.9rem', color: '#555' }}>
                      Mobile: <a href="tel:+917097212013">{site?.phone_mobile || '+91-7097212013'}</a>
                      <br />
                      Office: <a href="tel:+919246850892">{site?.phone_office || '+91-9246850892'}</a>
                    </div>
                  </div>
                </div>

                <div className="contact-info-item">
                  <span className="contact-icon-circle"><Mail size={18} /></span>
                  <div>
                    <strong>Email</strong>
                    <div style={{ fontSize: '0.9rem' }}>
                      <a href={`mailto:${site?.email || 'barontechnoproducts@gmail.com'}`}>
                        {site?.email || 'barontechnoproducts@gmail.com'}
                      </a>
                      {site?.email_alt && (
                        <>
                          <br />
                          <a href={`mailto:${site.email_alt}`}>{site.email_alt}</a>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="contact-info-item">
                  <span className="contact-icon-circle"><Clock size={18} /></span>
                  <div>
                    <strong>Business Hours</strong>
                    <div style={{ fontSize: '0.9rem', color: '#555' }}>
                      {site?.hours || 'Monday - Saturday: 8AM - 7PM'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <iframe
            title="Baron Techno Products Location Map"
            className="map-frame"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={
              site?.maps_embed_url ||
              'https://www.google.com/maps?q=Baron+Techno+Products+Ranigunj+Secunderabad+Hyderabad+500003&output=embed'
            }
          />
        </div>
      </section>
    </>
  )
}
