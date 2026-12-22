import React, { useState } from 'react'
import { Image as ImageIcon, Upload } from 'lucide-react'
import { adminApi } from '../api/client.js'

export default function AdminImageInput({ label = 'Image', value = '', onChange }) {
  const [uploading, setUploading] = useState(false)
  const [err, setErr] = useState('')

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setErr('')
    if (file.size > 5 * 1024 * 1024) {
      setErr('File must be under 5 MB.')
      return
    }
    setUploading(true)
    const reader = new FileReader()
    reader.onload = async () => {
      try {
        const res = await adminApi.uploadImage(file.name, String(reader.result || ''))
        onChange(res.url)
      } catch (uploadErr) {
        setErr(uploadErr.message || 'Upload failed.')
      } finally {
        setUploading(false)
        e.target.value = ''
      }
    }
    reader.onerror = () => {
      setErr('Could not read selected file.')
      setUploading(false)
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <div className="adm-img-input-row">
        <div className="adm-img-preview">
          {value ? (
            <img src={value} alt={label} onError={(e) => { e.currentTarget.style.display = 'none' }} />
          ) : (
            <ImageIcon size={22} color="#64748b" />
          )}
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <input
            type="text"
            className="form-control"
            placeholder="Paste image URL (https://...) or upload a file"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={14} />
              {uploading ? 'Uploading...' : 'Upload Photo'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                style={{ display: 'none' }}
                onChange={handleFile}
                disabled={uploading}
              />
            </label>
            {err && <span style={{ color: '#dc2626', fontSize: '0.8rem' }}>{err}</span>}
          </div>
        </div>
      </div>
    </div>
  )
}
