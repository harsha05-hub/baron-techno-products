import React, { useEffect, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import SmartImage from './SmartImage.jsx'

export default function ProductCarousel({ products = [] }) {
  const [startIdx, setStartIdx] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || products.length <= 1) return
    const timer = setInterval(() => {
      setStartIdx((prev) => (prev + 1) % products.length)
    }, 4200)
    return () => clearInterval(timer)
  }, [paused, products.length])

  if (!products.length) return null

  const visibleCount = Math.min(3, products.length)
  const visibleItems = []
  for (let i = 0; i < visibleCount; i += 1) {
    visibleItems.push(products[(startIdx + i) % products.length])
  }

  const handlePrev = () => {
    setStartIdx((prev) => (prev - 1 + products.length) % products.length)
  }

  const handleNext = () => {
    setStartIdx((prev) => (prev + 1) % products.length)
  }

  return (
    <div
      className="carousel-wrap"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {products.length > 1 && (
        <button
          type="button"
          className="carousel-arrow prev"
          onClick={handlePrev}
          aria-label="Previous product"
        >
          <ChevronLeft size={22} />
        </button>
      )}

      <div className="carousel-grid">
        {visibleItems.map((item) => (
          <div key={`${item.id}-${startIdx}`} className="carousel-card">
            <div className="carousel-img">
              <SmartImage src={item.image_url} alt={item.name} fallbackLabel={item.name} />
            </div>
            <div className="carousel-body">
              <h4>{item.name}</h4>
              <p>{item.description}</p>
              <Link
                to={item.category_slug ? `/products/${item.category_slug}` : '/contact'}
                className="btn btn-outline btn-sm"
                style={{ alignSelf: 'center' }}
              >
                Explore <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {products.length > 1 && (
        <button
          type="button"
          className="carousel-arrow next"
          onClick={handleNext}
          aria-label="Next product"
        >
          <ChevronRight size={22} />
        </button>
      )}

      <div className="carousel-dots">
        {products.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            className={`carousel-dot ${idx === startIdx ? 'active' : ''}`}
            onClick={() => setStartIdx(idx)}
            aria-label={`Show slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  )
}
