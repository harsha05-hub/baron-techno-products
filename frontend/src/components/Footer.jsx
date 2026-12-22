import React from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Facebook, Instagram, Mail, MapPin, Phone, Twitter } from 'lucide-react'
import SmartImage from './SmartImage.jsx'

export default function Footer({ site }) {
  const footerCats = site?.footer_categories || []
  const socials = site?.socials || {}

  return (
    <>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-widget">
            <SmartImage
              src={site?.footer_logo_url || 'https://barontechnoproducts.in/image/footer-log.png'}
              alt="Baron Techno Products"
              className="footer-logo-img"
              fallbackLabel="BARON TECHNO PRODUCTS"
            />
            <p style={{ lineHeight: 1.75 }}>{site?.footer_summary}</p>
          </div>

          <div className="footer-widget">
            <h4>Our Products</h4>
            <ul className="footer-links">
              {footerCats.map((cat) => (
                <li key={cat.slug}>
                  <Link to={`/products/${cat.slug}`}>
                    <ChevronRight size={13} />
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-widget">
            <h4>Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/"><ChevronRight size={13} />Home</Link></li>
              <li><Link to="/about"><ChevronRight size={13} />About Us</Link></li>
              <li><Link to="/shop"><ChevronRight size={13} />Products</Link></li>
              <li><Link to="/gallery"><ChevronRight size={13} />Gallery</Link></li>
              <li><Link to="/ro-spare-parts"><ChevronRight size={13} />RO Spare Parts</Link></li>
              <li><Link to="/downloads"><ChevronRight size={13} />Downloads</Link></li>
              <li><Link to="/products/other-products"><ChevronRight size={13} />New Products</Link></li>
              <li><Link to="/contact"><ChevronRight size={13} />Contact Us</Link></li>
            </ul>
          </div>

          <div className="footer-widget footer-contact">
            <h4>Get In Touch</h4>
            <p>
              <strong>{site?.proprietor || 'Mr. Amarnath'} (Proprietor)</strong>
            </p>
            <p>
              <Phone size={15} style={{ marginTop: 4, flexShrink: 0, color: '#5eead4' }} />
              <span>Mobile: {site?.phone_mobile || '+91-7097212013'}</span>
            </p>
            <p>
              <Phone size={15} style={{ marginTop: 4, flexShrink: 0, color: '#5eead4' }} />
              <span>Office: {site?.phone_office || '+91-9246850892'}</span>
            </p>
            <p>
              <MapPin size={15} style={{ marginTop: 4, flexShrink: 0, color: '#5eead4' }} />
              <span>{site?.address_footer || '#26-B, Bansilalpet, RP Road, Secunderabad, Telangana 500003, India.'}</span>
            </p>
            <p>
              <Mail size={15} style={{ marginTop: 4, flexShrink: 0, color: '#5eead4' }} />
              <span>{site?.email || 'barontechnoproducts@gmail.com'}</span>
            </p>

            <div className="footer-socials">
              <a href={socials.facebook || '#'} target="_blank" rel="noreferrer" aria-label="Facebook">
                <Facebook size={15} />
              </a>
              <a href={socials.instagram || '#'} target="_blank" rel="noreferrer" aria-label="Instagram">
                <Instagram size={15} />
              </a>
              <a href={socials.twitter || '#'} target="_blank" rel="noreferrer" aria-label="Twitter">
                <Twitter size={15} />
              </a>
            </div>
          </div>
        </div>
      </footer>

      <div className="copyright-bar">
        <div className="container copyright-inner">
          <span>© {new Date().getFullYear()} BARON TECHNO PRODUCTS. All Rights Reserved.</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <span>Water Purification &amp; Automation Solutions • Secunderabad, Hyderabad</span>
            <Link to="/admin" style={{ color: '#5eead4', fontWeight: 600 }}>
              Admin Portal
            </Link>
          </span>
        </div>
      </div>
    </>
  )
}
