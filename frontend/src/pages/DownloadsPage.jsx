import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, FileText } from 'lucide-react'
import { api } from '../api/client.js'
import ProductSidebar from '../components/ProductSidebar.jsx'
import Reveal from '../components/Reveal.jsx'

export default function DownloadsPage({ categories }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    api
      .getDownloads()
      .then((data) => {
        if (active) setItems(data)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Downloads</h1>
          <div className="breadcrumb">
            <Link to="/">Home</Link> <span>/</span> <span>Downloads</span>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container content-layout">
          <div>
            <p className="section-eyebrow">Brochures &amp; Specifications</p>
            <h2 className="section-heading with-line">Product Catalogs &amp; Quotations</h2>
            <p>
              Download official technical brochures, quotations, and specification sheets for our
              Commercial RO Plants, Industrial RO Systems, Water Softeners, Timers, and Conditioners.
            </p>

            {loading ? (
              <div className="loading-box">Loading downloads...</div>
            ) : (
              <div className="download-list" style={{ marginTop: 22 }}>
                {items.map((doc, idx) => (
                  <Reveal key={doc.id} variant="up" delay={Math.min((idx % 4) * 60, 200)}>
                    <div className="download-card">
                      <div style={{ display: 'flex', gap: 12 }}>
                        <FileText size={24} color="#0e9aa7" style={{ flexShrink: 0, marginTop: 2 }} />
                        <div>
                          <h4>{doc.title}</h4>
                          <p>{doc.description}</p>
                          <span className="type-tag" style={{ marginTop: 8, display: 'inline-block' }}>
                            {doc.category} • {doc.file_type}
                          </span>
                        </div>
                      </div>
                      <a
                        href={doc.file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-primary btn-sm"
                        style={{ flexShrink: 0 }}
                      >
                        <Download size={14} /> Open
                      </a>
                    </div>
                  </Reveal>
                ))}
              </div>
            )}
          </div>

          <ProductSidebar categories={categories} defaultService="Brochure Request" />
        </div>
      </section>
    </>
  )
}
