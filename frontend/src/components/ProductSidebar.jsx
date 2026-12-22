import React from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import QuickContactForm from './QuickContactForm.jsx'

export default function ProductSidebar({ categories = [], activeSlug = '', defaultService = '' }) {
  return (
    <aside className="sidebar-stack">
      <div className="sidebar-box">
        <h4>Our Product Categories</h4>
        <ul className="sidebar-cat-list">
          {categories.map((cat) => (
            <li key={cat.slug}>
              <Link
                to={`/products/${cat.slug}`}
                className={cat.slug === activeSlug ? 'active' : ''}
              >
                <ChevronRight size={14} />
                <span>{cat.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <QuickContactForm defaultService={defaultService} />
    </aside>
  )
}
