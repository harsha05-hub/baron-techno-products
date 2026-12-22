import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { api } from '../api/client.js'
import ProductSidebar from '../components/ProductSidebar.jsx'
import SmartImage from '../components/SmartImage.jsx'
import Reveal from '../components/Reveal.jsx'

export default function AboutPage({ categories }) {
  const [about, setAbout] = useState(null)

  useEffect(() => {
    let active = true
    api.getAbout().then((data) => {
      if (active) setAbout(data)
    }).catch(() => {})
    return () => { active = false }
  }, [])

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>About Us</h1>
          <div className="breadcrumb">
            <Link to="/">Home</Link> <span>/</span> <span>About Us</span>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container content-layout">
          <div>
            {!about ? (
              <div className="loading-box">Loading company profile...</div>
            ) : (
              <>
                <p className="section-eyebrow">Since 2002 • Hyderabad, India</p>
                <h2 className="section-heading with-line">{about.heading}</h2>
                <p>{about.intro}</p>

                <h3 style={{ marginTop: 28, color: 'var(--teal-dark)' }}>Our Infrastructure</h3>
                <p>{about.infrastructure}</p>

                <h3 style={{ marginTop: 24, color: 'var(--teal-dark)' }}>Specialized in Industry</h3>
                <p>{about.specialized}</p>

                <h3 style={{ marginTop: 24, color: 'var(--teal-dark)' }}>Why Us?</h3>
                <ul className="check-list">
                  {about.why_us?.map((pt) => (
                    <li key={pt}>
                      <CheckCircle2 size={18} color="#0e9aa7" style={{ marginTop: 3, flexShrink: 0 }} />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <h3 style={{ marginTop: 24, color: 'var(--teal-dark)' }}>Our Vision</h3>
                <p>{about.vision}</p>

                <h3 style={{ marginTop: 24, color: 'var(--teal-dark)' }}>Our Essence</h3>
                <ul className="check-list">
                  {about.essence?.map((pt) => (
                    <li key={pt}>
                      <CheckCircle2 size={18} color="#10b981" style={{ marginTop: 3, flexShrink: 0 }} />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <h3 style={{ marginTop: 24, color: 'var(--teal-dark)' }}>Our Values</h3>
                <div className="product-grid">
                  {about.values?.map((val, idx) => (
                    <Reveal key={val.title} variant="scale" delay={idx * 70}>
                      <div className="why-card" style={{ padding: '18px 20px' }}>
                        <h4 style={{ marginBottom: 6 }}>{val.title}</h4>
                        <p style={{ fontSize: '0.88rem' }}>{val.text}</p>
                      </div>
                    </Reveal>
                  ))}
                </div>

                <h3 style={{ marginTop: 28, color: 'var(--teal-dark)' }}>Our Executive Team</h3>
                <p>{about.team}</p>

                <h3 style={{ marginTop: 28, color: 'var(--teal-dark)' }}>Our Certificates</h3>
                <div className="cert-grid">
                  {about.certificates?.map((cert, idx) => (
                    <Reveal key={cert.id} variant="up" delay={idx * 65}>
                      <div className="cert-card">
                        <SmartImage src={cert.image_url} alt={cert.title} fallbackLabel={cert.title} />
                        <div className="cert-card-title">
                          {cert.title}
                          <div style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                            {cert.issuer}
                          </div>
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </>
            )}
          </div>

          <ProductSidebar categories={categories} defaultService="General Inquiry" />
        </div>
      </section>
    </>
  )
}
