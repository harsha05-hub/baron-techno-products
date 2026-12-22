import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { api } from '../api/client.js'
import SmartImage from '../components/SmartImage.jsx'
import Reveal from '../components/Reveal.jsx'

export default function GalleryPage() {
  const [filter, setFilter] = useState('all')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    api
      .getGallery(filter)
      .then((data) => {
        if (active) setItems(data)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [filter])

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Gallery</h1>
          <div className="breadcrumb">
            <Link to="/">Home</Link> <span>/</span> <span>Gallery</span>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="text-center" style={{ marginBottom: 26 }}>
            <p className="section-eyebrow">Products &amp; On-Site Work</p>
            <h2 className="section-heading centered with-line">Baron Techno Products Gallery</h2>
          </div>

          <div className="filter-tabs" style={{ justifyContent: 'center' }}>
            {[
              { id: 'all', label: 'View All' },
              { id: 'product', label: 'Products' },
              { id: 'installation', label: 'Installations' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`filter-tab ${filter === tab.id ? 'active' : ''}`}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="loading-box">Loading gallery...</div>
          ) : (
            <div className="gallery-grid">
              {items.map((item, idx) => (
                <Reveal key={item.id} variant="scale" delay={Math.min((idx % 6) * 55, 280)}>
                  <div
                    className="gallery-card"
                    onClick={() => setSelected(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && setSelected(item)}
                  >
                    <div className="gallery-card-img">
                      <SmartImage src={item.image_url} alt={item.title} fallbackLabel={item.title} />
                    </div>
                    <div className="gallery-card-caption">
                      <span>{item.title}</span>
                      <span className="type-tag">{item.item_type}</span>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {selected && (
        <div className="lightbox-overlay" onClick={() => setSelected(null)}>
          <div className="lightbox-box" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setSelected(null)}
              aria-label="Close preview"
            >
              <X size={20} />
            </button>
            <SmartImage src={selected.image_url} alt={selected.title} fallbackLabel={selected.title} />
            <div className="lightbox-caption">
              <span>{selected.title}</span>
              <span className="type-tag">{selected.item_type}</span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
