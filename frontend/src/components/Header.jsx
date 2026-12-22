import React, { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  ChevronDown,
  Facebook,
  Instagram,
  Mail,
  Menu,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Twitter,
  X,
  Youtube,
} from 'lucide-react'
import SmartImage from './SmartImage.jsx'

export default function Header({ site }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navCategories = site?.nav_categories || []
  const phoneDisplay = site?.phone_mobile_display || '07097212013'
  const phoneHref = `tel:${(site?.phone_mobile || '+917097212013').replace(/[^+\d]/g, '')}`
  const email = site?.email || 'barontechnoproducts@gmail.com'
  const socials = site?.socials || {}

  const isProductsActive = location.pathname.startsWith('/products/')

  const closeAll = () => {
    setMobileOpen(false)
    setDropdownOpen(false)
  }

  return (
    <>
      <div className="top-utility-bar">
        <div className="container top-utility-inner">
          <div className="utility-left">
            <span className="utility-iso">
              <ShieldCheck size={13} />
              ISO 9001:2015 Certified
            </span>
            <a href={phoneHref} className="utility-item">
              <Phone size={13} />
              {phoneDisplay}
            </a>
            <a href={`mailto:${email}`} className="utility-item">
              <Mail size={13} />
              {email}
            </a>
          </div>

          <ul className="social-mini" aria-label="Social Media">
            <li>
              <a href={socials.facebook || '#'} target="_blank" rel="noreferrer" aria-label="Facebook">
                <Facebook size={13} />
              </a>
            </li>
            <li>
              <a href={socials.twitter || '#'} target="_blank" rel="noreferrer" aria-label="Twitter">
                <Twitter size={13} />
              </a>
            </li>
            <li>
              <a href={socials.instagram || '#'} target="_blank" rel="noreferrer" aria-label="Instagram">
                <Instagram size={13} />
              </a>
            </li>
            <li>
              <a href={socials.youtube || '#'} target="_blank" rel="noreferrer" aria-label="YouTube">
                <Youtube size={14} />
              </a>
            </li>
          </ul>
        </div>
      </div>

      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="container nav-bar-inner">
          <Link to="/" className="brand-link" onClick={closeAll}>
            <SmartImage
              src={site?.logo_url || 'https://barontechnoproducts.in/image/Baron-logo.png'}
              alt="Baron Techno Products Logo"
              className="brand-logo-img"
              fallbackLabel="Baron Techno Products"
            />
          </Link>

          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            Menu
          </button>

          <nav className={`main-nav ${mobileOpen ? 'open' : ''}`} aria-label="Main Navigation">
            <ul className="nav-list">
              <li className="nav-item">
                <NavLink to="/" end className="nav-link" onClick={closeAll}>
                  Home
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/about" className="nav-link" onClick={closeAll}>
                  About
                </NavLink>
              </li>
              <li
                className="nav-item"
                onMouseEnter={() => {
                  if (window.innerWidth > 920) setDropdownOpen(true)
                }}
                onMouseLeave={() => {
                  if (window.innerWidth > 920) setDropdownOpen(false)
                }}
              >
                <button
                  type="button"
                  className={`nav-link ${isProductsActive ? 'active' : ''}`}
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  aria-expanded={dropdownOpen}
                >
                  Products <ChevronDown size={14} />
                </button>
                {dropdownOpen && (
                  <ul className="nav-dropdown">
                    {navCategories.map((cat) => (
                      <li key={cat.slug}>
                        <Link to={`/products/${cat.slug}`} onClick={closeAll}>
                          <span>{cat.name}</span>
                          {cat.is_new && <span className="badge-new">New</span>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
              <li className="nav-item">
                <NavLink to="/gallery" className="nav-link" onClick={closeAll}>
                  Gallery
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/ro-spare-parts" className="nav-link" onClick={closeAll}>
                  Spare Parts
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/downloads" className="nav-link" onClick={closeAll}>
                  Downloads
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/contact" className="nav-link" onClick={closeAll}>
                  Contact
                </NavLink>
              </li>
            </ul>

            <div className="nav-cta-group">
              <Link to="/shop" className="shop-nav-btn" onClick={closeAll}>
                <ShoppingBag size={15} />
                Shop Now
              </Link>
            </div>
          </nav>
        </div>
      </header>
    </>
  )
}
