import React from 'react'
import { MessageSquareQuote, PhoneCall } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function FloatingContact({ site }) {
  const phoneHref = `tel:${(site?.phone_mobile || '+917097212013').replace(/[^+\d]/g, '')}`
  return (
    <div className="floating-actions" aria-label="Quick Contact Actions">
      <Link to="/contact" className="fab fab-quote" title="Request a Quote">
        <MessageSquareQuote size={20} />
        <span className="fab-label">Get Quote</span>
      </Link>
      <a href={phoneHref} className="fab fab-call" title="Call Now">
        <span className="fab-pulse" aria-hidden="true" />
        <PhoneCall size={20} />
      </a>
    </div>
  )
}
