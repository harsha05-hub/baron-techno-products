import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import OrderModal from '../components/OrderModal.jsx'
import SmartImage from '../components/SmartImage.jsx'
import Reveal from '../components/Reveal.jsx'

const SHOP_CARDS = [
  {
    title: 'Alkaline Water Purifier - Water Ionizer',
    slug: 'alkaline-water-ionizer',
    image_url: 'https://barontechnoproducts.in/image/Alkaline.jpg',
    description: 'Explore JA-103, JA-303, JA-503, JA-703, and JA-2000 alkaline ionizer models.',
  },
  {
    title: 'Domestic Water Purifier',
    slug: 'domestic-water-purifiers',
    image_url: 'https://barontechnoproducts.in/image/AQUA-Glory.jpg',
    description: 'RO, UV, undersink, Dolphin, and non-electrical water purifiers for homes.',
  },
  {
    title: 'Commercial Water Purifier',
    slug: 'commercial-water-purifier',
    image_url: 'https://barontechnoproducts.in/image/Commercial-Ro.jpg',
    description: '50 LPH to 5000 LPH Commercial & SS RO Plants for institutions and businesses.',
  },
  {
    title: 'Industrial RO Water Plant',
    slug: 'industrial-ro-plant',
    image_url: 'https://barontechnoproducts.in/image/Industrial-Ro.jpg',
    description: 'Heavy-duty custom industrial Reverse Osmosis systems engineered for high TDS.',
  },
]

export default function ShopPage({ categories = [] }) {
  const [orderProduct, setOrderProduct] = useState(null)
  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Shop Products</h1>
          <div className="breadcrumb">
            <Link to="/">Home</Link> <span>/</span> <span>Shop Now</span>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="text-center" style={{ maxWidth: 740, margin: '0 auto 30px' }}>
            <p className="section-eyebrow">Request Direct Factory Pricing</p>
            <h2 className="section-heading centered with-line">Our Featured Product Lines</h2>
            <p>
              Select a product category below to inspect models and specifications, or contact our
              Secunderabad sales team directly for an instant wholesale or retail quotation.
            </p>
          </div>

          <div className="product-grid">
            {SHOP_CARDS.map((card, idx) => (
              <Reveal key={card.slug} variant="up" delay={idx * 80}>
                <div className="product-card">
                  <div className="product-card-img" style={{ height: 240 }}>
                    <SmartImage src={card.image_url} alt={card.title} fallbackLabel={card.title} />
                  </div>
                  <div className="product-card-body">
                    <h4>{card.title}</h4>
                    <p>{card.description}</p>
                    <div className="card-actions">
                      <button
                        type="button"
                        className="btn btn-accent btn-sm"
                        onClick={() => setOrderProduct({ name: card.title, model_code: '' })}
                      >
                        <ShoppingBag size={13} /> Order Online
                      </button>
                      <Link to={`/products/${card.slug}`} className="btn btn-primary btn-sm">
                        View Models <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {categories.length > 0 && (
            <div style={{ marginTop: 48 }}>
              <h3 className="section-heading with-line" style={{ fontSize: '1.4rem' }}>
                All Categories
              </h3>
              <div className="product-grid cols-3">
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    to={`/products/${cat.slug}`}
                    className="why-card"
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    <h4 style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span>{cat.name}</span>
                      {cat.is_new && <span className="badge-new">New</span>}
                    </h4>
                    <p style={{ fontSize: '0.84rem', color: '#6e7889' }}>{cat.tagline}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
      <OrderModal product={orderProduct} onClose={() => setOrderProduct(null)} />
    </>
  )
}
