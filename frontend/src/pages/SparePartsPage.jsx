import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { api } from '../api/client.js'
import SmartImage from '../components/SmartImage.jsx'
import Reveal from '../components/Reveal.jsx'

export default function SparePartsPage() {
  const [spares, setSpares] = useState([])
  const [search, setSearch] = useState('')
  const [group, setGroup] = useState('All')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    api
      .getSpares()
      .then((data) => {
        if (active) setSpares(data)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const groups = useMemo(() => {
    const uniq = Array.from(new Set(spares.map((s) => s.group_name)))
    return ['All', ...uniq]
  }, [spares])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return spares.filter((item) => {
      const matchGroup = group === 'All' || item.group_name === group
      const matchQ = !q || item.name.toLowerCase().includes(q) || item.group_name.toLowerCase().includes(q)
      return matchGroup && matchQ
    })
  }, [spares, group, search])

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>RO Spare Parts</h1>
          <div className="breadcrumb">
            <Link to="/">Home</Link> <span>/</span> <span>RO Spare Parts</span>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 18, flexWrap: 'wrap' }}>
            <div>
              <p className="section-eyebrow">Genuine Components</p>
              <h2 className="section-heading with-line">RO Spare Parts &amp; Raw Materials</h2>
            </div>
            <div style={{ position: 'relative', minWidth: 260 }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#6e7889' }}
              />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: 36 }}
                placeholder="Search spare parts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-tabs" style={{ marginTop: 18 }}>
            {groups.map((g) => (
              <button
                key={g}
                type="button"
                className={`filter-tab ${group === g ? 'active' : ''}`}
                onClick={() => setGroup(g)}
                style={{ padding: '6px 14px', fontSize: '0.76rem' }}
              >
                {g}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="loading-box">Loading spare parts...</div>
          ) : (
            <div className="product-grid cols-4">
              {filtered.map((item, idx) => (
                <Reveal key={item.id} variant="up" delay={Math.min((idx % 4) * 55, 220)}>
                  <div className="product-card">
                    <div className="product-card-img" style={{ height: 170 }}>
                      <span className="model-pill">{item.group_name}</span>
                      <SmartImage src={item.image_url} alt={item.name} fallbackLabel={item.name} />
                    </div>
                    <div className="product-card-body">
                      <h4>{item.name}</h4>
                      <p>{item.description}</p>
                      <div className="card-actions">
                        <Link to="/contact" className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                          Get Price
                        </Link>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="loading-box">No spare parts matched "{search}".</div>
          )}
        </div>
      </section>
    </>
  )
}
