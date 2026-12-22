import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronRight,
  Droplets,
  Globe2,
  Headphones,
  PhoneCall,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { api } from '../api/client.js'
import ProductCarousel from '../components/ProductCarousel.jsx'
import Reveal from '../components/Reveal.jsx'
import SmartImage from '../components/SmartImage.jsx'

const WHY_ICONS = [Award, ShieldCheck, Headphones]

export default function HomePage({ site }) {
  const [home, setHome] = useState(null)

  useEffect(() => {
    let active = true
    api
      .getHome()
      .then((data) => {
        if (active) setHome(data)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const portfolio = home?.portfolio || site?.nav_categories || []
  const services = home?.service_cards || []
  const whyItems = home?.why_choose_us || []
  const popular = home?.popular_products || []

  const heroImg = site?.hero_image_url || 'https://barontechnoproducts.in/image/commercial-ro-01.jpg'
  const midBannerBg = site?.mid_banner_bg_url || 'https://barontechnoproducts.in/image/home-background.png'

  return (
    <>
      {/* 1. Modern Animated Hero Banner */}
      <section className="hero-banner">
        <img src={heroImg} alt="Commercial RO Plant by Baron Techno Products" className="hero-bg-img" />
        <div className="hero-orb hero-orb-1" aria-hidden="true" />
        <div className="hero-orb hero-orb-2" aria-hidden="true" />
        <div className="hero-overlay">
          <div className="container hero-layout">
            <div className="hero-text-box">
              <span className="hero-pill">
                <Droplets size={14} />
                BARON™ • ISO 9001:2015 Certified Manufacturer
              </span>
              <h1>
                Pure Water Systems for{' '}
                <span className="hero-highlight">Homes &amp; Industry</span>
              </h1>
              <p>
                Trusted manufacturers of Commercial &amp; Industrial RO Plants, Domestic Purifiers,
                Water Softeners, and Smart Automation Devices in Hyderabad since 2002.
              </p>
              <div className="hero-btns">
                <Link to="/products/commercial-water-purifier" className="btn btn-accent">
                  Explore RO Plants <ArrowRight size={16} />
                </Link>
                <Link to="/contact" className="btn btn-ghost-light">
                  Get Free Quote
                </Link>
              </div>
            </div>

            <div className="hero-glass-panel" aria-label="Company Highlights">
              <div className="hero-stat-card">
                <div className="hero-stat-value">2002</div>
                <div className="hero-stat-label">Established in Hyderabad</div>
              </div>
              <div className="hero-stat-card">
                <div className="hero-stat-value">ISO</div>
                <div className="hero-stat-label">9001:2015 Quality Certified</div>
              </div>
              <div className="hero-stat-card">
                <div className="hero-stat-value">15+</div>
                <div className="hero-stat-label">Product Categories</div>
              </div>
              <div className="hero-stat-card">
                <div className="hero-stat-value">5000+</div>
                <div className="hero-stat-label">LPH Commercial Capacity</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Callout Strip */}
      <section className="callout-strip">
        <div className="container callout-inner">
          <h3>Baron Techno Products — Your Premier Water Purification Experts in Hyderabad</h3>
          <a
            href={`tel:${(site?.phone_office || '+919246850892').replace(/[^+\d]/g, '')}`}
            className="callout-phone"
          >
            <PhoneCall size={18} />
            <span>Call {site?.phone_office_display || '09246850892'}</span>
          </a>
        </div>
      </section>

      {/* 3. Welcome / About + Product Portfolio */}
      <section className="section-pad section-surface">
        <div className="container welcome-grid">
          <Reveal variant="left">
            <span className="section-eyebrow">
              <Sparkles size={13} /> Welcome To
            </span>
            <h2 className="section-heading with-line">Baron Techno Products</h2>
            <p className="welcome-lead">
              Industrial &amp; Commercial RO Plant Manufacturers in Hyderabad, India.
            </p>
            <p>
              An ISO 9001:2015 certified company established in the year 2002 in Telangana (India),
              Baron Techno Products is a trusted manufacturer, supplier, and trader of Domestic Water
              Purifiers, Commercial Water Purifiers, Industrial RO Plants, Water Softeners, Water Level
              Controllers, Catalytic &amp; Electronic Water Conditioners, School Bell Timers, Solar Water
              Heaters, and energy-saving utility devices under the trademark <strong>BARON™</strong>.
            </p>
            <p>
              Under the experienced mentorship of <strong>{site?.proprietor || 'Mr. Amarnath'}</strong>,
              we serve domestic and industrial clients across India as well as international markets
              including <strong>South Africa, Malaysia, and Nepal</strong>.
            </p>

            <div className="trust-chips">
              <span className="trust-chip">
                <ShieldCheck size={15} color="#0e9aa7" /> CE &amp; ISO Certified
              </span>
              <span className="trust-chip">
                <Globe2 size={15} color="#0e9aa7" /> Global Export Presence
              </span>
              <span className="trust-chip">
                <CheckCircle2 size={15} color="#10b981" /> Genuine RO Spares
              </span>
            </div>

            <Link to="/about" className="btn btn-navy">
              Read Our Story <ArrowRight size={15} />
            </Link>
          </Reveal>

          <Reveal variant="right" delay={120}>
            <div className="portfolio-card">
              <h4>Our Product Portfolio</h4>
              <ul className="portfolio-list">
                {portfolio.map((cat) => (
                  <li key={cat.slug}>
                    <Link to={`/products/${cat.slug}`}>
                      <span className="arrow-left">
                        <ChevronRight size={15} color="#0e9aa7" />
                        <span>{cat.name}</span>
                      </span>
                      {cat.is_new && <span className="badge-new">New</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Services / What We Do */}
      <section className="section-pad services-section">
        <div className="container">
          <Reveal variant="up">
            <span className="section-eyebrow">Our Solutions</span>
            <h2 className="section-heading with-line">What We Do</h2>
            <p style={{ maxWidth: 740, color: 'var(--text-muted)' }}>
              Discover top-quality, energy-efficient water purification and treatment systems tailored
              for homes, apartments, schools, hospitals, and factories across Hyderabad and beyond.
            </p>
          </Reveal>

          <div className="services-grid">
            {services.map((card, idx) => {
              const target =
                card.slug === 'ro-spare-parts' ? '/ro-spare-parts' : `/products/${card.slug}`
              return (
                <Reveal key={card.title} variant="up" delay={idx * 90}>
                  <div className="feature-card">
                    <Link to={target} className="feature-card-img">
                      <SmartImage src={card.image_url} alt={card.title} fallbackLabel={card.title} />
                    </Link>
                    <div className="feature-card-body">
                      <h3>
                        <Link to={target} style={{ color: 'inherit' }}>{card.title}</Link>
                      </h3>
                      <p>{card.summary}</p>
                      <Link to={target} className="learn-more-link">
                        Learn More <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* 5. Why Choose Us */}
      <section className="section-pad section-surface">
        <div className="container">
          <Reveal variant="up">
            <span className="section-eyebrow">The Difference</span>
            <h2 className="section-heading with-line">Why Choose Us</h2>
          </Reveal>

          <div className="why-grid">
            {whyItems.map((item, idx) => {
              const Icon = WHY_ICONS[idx % WHY_ICONS.length]
              return (
                <Reveal key={item.title} variant="scale" delay={idx * 110}>
                  <div className="why-card">
                    <div className="why-icon">
                      <Icon size={26} />
                    </div>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* 6. Mid-Page Banner */}
      <section
        className="mid-banner"
        style={{ backgroundImage: `url('${midBannerBg}')` }}
      >
        <div className="container">
          <Reveal variant="up">
            <h3>
              Our highly skilled engineers and technicians deliver dependable installation and
              optimization services for every water treatment operation.
            </h3>
            <Link to="/gallery" className="btn btn-accent">
              View Installations <ArrowRight size={16} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 7. Most Popular Products Carousel */}
      <section className="section-pad section-light">
        <div className="container">
          <Reveal variant="up" className="text-center">
            <span className="section-eyebrow">Baron Techno Products</span>
            <h2 className="section-heading centered with-line">Most Popular Products</h2>
          </Reveal>

          <Reveal variant="up" delay={120}>
            <ProductCarousel products={popular} />
          </Reveal>
        </div>
      </section>

      {/* 8. Bottom Talk-to-Us CTA */}
      <section className="callout-strip primary">
        <div className="container callout-inner">
          <h3>Talk to our experts about solving your water quality challenges</h3>
          <Link to="/contact" className="btn btn-accent">
            Contact Us Today <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </>
  )
}
