import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, Download, Mail, ShoppingBag } from 'lucide-react'
import { api } from '../api/client.js'
import OrderModal from '../components/OrderModal.jsx'
import ProductSidebar from '../components/ProductSidebar.jsx'
import SmartImage from '../components/SmartImage.jsx'
import Reveal from '../components/Reveal.jsx'

export default function ProductCategoryPage({ categories }) {
  const { slug } = useParams()
  const [category, setCategory] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [orderProduct, setOrderProduct] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    api
      .getCategory(slug)
      .then((data) => {
        if (active) setCategory(data)
      })
      .catch((err) => {
        if (active) setError(err.message || 'Category not found.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [slug])

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>{category?.name || 'Products'}</h1>
          <div className="breadcrumb">
            <Link to="/">Home</Link> <span>/</span> <span>Products</span> <span>/</span>{' '}
            <span>{category?.name || slug}</span>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container content-layout">
          <div>
            {loading ? (
              <div className="loading-box">Loading product details...</div>
            ) : error || !category ? (
              <div className="alert-error">
                {error || 'Product category not found.'}{' '}
                <Link to="/shop" style={{ textDecoration: 'underline' }}>Browse all products</Link>.
              </div>
            ) : (
              <>
                <div
                  style={{
                    background: 'linear-gradient(180deg, #f8fbfc 0%, #eaf5f7 100%)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    padding: 18,
                    marginBottom: 26,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    maxHeight: 340,
                    overflow: 'hidden',
                  }}
                >
                  <SmartImage
                    src={category.hero_image}
                    alt={category.name}
                    fallbackLabel={category.name}
                    className=""
                  />
                </div>

                <h2 className="section-heading with-line">{category.name}</h2>
                {category.tagline && (
                  <p className="welcome-lead">{category.tagline}</p>
                )}
                <p>{category.description}</p>

                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', margin: '18px 0 26px' }}>
                  <Link to="/contact" className="btn btn-primary">
                    <Mail size={16} /> Request Quotation
                  </Link>
                  {category.brochure_url && (
                    <a
                      href={category.brochure_url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline"
                    >
                      <Download size={16} /> {category.brochure_label || 'Download Brochure'}
                    </a>
                  )}
                </div>

                {category.products?.length > 0 && (
                  <>
                    <h3 style={{ color: 'var(--teal-dark)', marginTop: 28 }}>Available Models</h3>
                    <div className="product-grid">
                      {category.products.map((prod, idx) => (
                        <Reveal key={prod.id} variant="up" delay={Math.min(idx * 60, 280)}>
                          <div className="product-card">
                            <div className="product-card-img">
                              {prod.model_code && <span className="model-pill">{prod.model_code}</span>}
                              <SmartImage src={prod.image_url} alt={prod.name} fallbackLabel={prod.name} />
                            </div>
                            <div className="product-card-body">
                              <h4>{prod.name}</h4>
                              <p>{prod.description}</p>
                              {prod.specs?.length > 0 && (
                                <ul className="spec-list">
                                  {prod.specs.map((spec) => (
                                    <li key={spec}>
                                      <CheckCircle2 size={13} color="#0e9aa7" style={{ marginTop: 3, flexShrink: 0 }} />
                                      <span>{spec}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                              <div className="card-actions">
                                <button
                                  type="button"
                                  className="btn btn-accent btn-sm"
                                  onClick={() => setOrderProduct(prod)}
                                >
                                  <ShoppingBag size={13} /> Order Online
                                </button>
                                <Link to="/contact" className="btn btn-primary btn-sm">
                                  Enquire
                                </Link>
                                {prod.brochure_url && (
                                  <a
                                    href={prod.brochure_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-outline btn-sm"
                                  >
                                    <Download size={13} /> PDF
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </Reveal>
                      ))}
                    </div>
                  </>
                )}

                {category.features?.length > 0 && (
                  <div style={{ marginTop: 32 }}>
                    <h3 style={{ color: 'var(--teal-dark)' }}>Key Features</h3>
                    <ul className="check-list">
                      {category.features.map((f) => (
                        <li key={f}>
                          <CheckCircle2 size={17} color="#0e9aa7" style={{ marginTop: 3, flexShrink: 0 }} />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {category.specifications?.length > 0 && (
                  <div style={{ marginTop: 24 }}>
                    <h3 style={{ color: 'var(--teal-dark)' }}>Technical Specifications</h3>
                    <div className="sidebar-box">
                      <ul className="check-list" style={{ margin: 0 }}>
                        {category.specifications.map((s) => (
                          <li key={s}>
                            <CheckCircle2 size={16} color="#10b981" style={{ marginTop: 3, flexShrink: 0 }} />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {category.applications?.length > 0 && (
                  <div style={{ marginTop: 24 }}>
                    <h3 style={{ color: 'var(--teal-dark)' }}>Applications</h3>
                    <ul className="check-list">
                      {category.applications.map((a) => (
                        <li key={a}>
                          <CheckCircle2 size={17} color="#0e9aa7" style={{ marginTop: 3, flexShrink: 0 }} />
                          <span>{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>

          <ProductSidebar
            categories={categories}
            activeSlug={slug}
            defaultService={category?.name || ''}
          />
        </div>
      </section>
      <OrderModal product={orderProduct} onClose={() => setOrderProduct(null)} />
    </>
  )
}
