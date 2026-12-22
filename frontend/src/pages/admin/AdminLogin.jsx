import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, Lock, Phone, ShieldCheck } from 'lucide-react'
import { adminApi, adminAuth } from '../../api/client.js'

export default function AdminLogin({ onLoggedIn }) {
  const [mobile, setMobile] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await adminApi.login(mobile.trim(), password)
      adminAuth.setToken(res.token)
      onLoggedIn(res)
    } catch (err) {
      setError(err.message || 'Invalid mobile number or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="adm-login-page">
      <div className="adm-login-card">
        <div className="adm-login-badge">
          <ShieldCheck size={28} />
        </div>
        <h1>Baron Admin Portal</h1>
        <p className="adm-login-sub">
          Manage customer queries, online orders, product photos, and website content.
        </p>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="adm-mobile">Mobile Number</label>
            <div className="adm-input-icon-wrap">
              <Phone size={16} className="adm-input-icon" />
              <input
                id="adm-mobile"
                type="tel"
                className="form-control"
                style={{ paddingLeft: 40 }}
                placeholder="Enter admin mobile number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="adm-pw">Password</label>
            <div className="adm-input-icon-wrap">
              <Lock size={16} className="adm-input-icon" />
              <input
                id="adm-pw"
                type={showPw ? 'text' : 'password'}
                className="form-control"
                style={{ paddingLeft: 40, paddingRight: 42 }}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="adm-pw-toggle"
                onClick={() => setShowPw((p) => !p)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: 8, padding: '13px 20px' }}
            disabled={loading}
          >
            {loading ? 'Signing In...' : 'Sign In to Admin Portal'}
          </button>
        </form>

        <div style={{ marginTop: 22, textAlign: 'center' }}>
          <Link to="/" className="adm-back-link">
            <ArrowLeft size={14} /> Back to Customer Website
          </Link>
        </div>
      </div>
    </div>
  )
}
