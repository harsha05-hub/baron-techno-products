import React, { useEffect, useState } from 'react'
import { adminApi, adminAuth } from '../api/client.js'
import AdminLogin from './admin/AdminLogin.jsx'
import AdminDashboard from './admin/AdminDashboard.jsx'

export default function AdminPage({ onSiteUpdated }) {
  const [checking, setChecking] = useState(true)
  const [admin, setAdmin] = useState(null)

  useEffect(() => {
    const token = adminAuth.getToken()
    if (!token) {
      setChecking(false)
      return
    }
    adminApi
      .me()
      .then((res) => setAdmin(res))
      .catch(() => {
        adminAuth.clear()
        setAdmin(null)
      })
      .finally(() => setChecking(false))
  }, [])

  const handleLogout = () => {
    adminAuth.clear()
    setAdmin(null)
  }

  if (checking) {
    return (
      <div className="adm-login-page">
        <div className="adm-login-card" style={{ textAlign: 'center' }}>
          Verifying admin session...
        </div>
      </div>
    )
  }

  if (!admin) {
    return <AdminLogin onLoggedIn={(info) => setAdmin(info)} />
  }

  return (
    <AdminDashboard
      admin={admin}
      onLogout={handleLogout}
      onSiteUpdated={onSiteUpdated}
    />
  )
}
