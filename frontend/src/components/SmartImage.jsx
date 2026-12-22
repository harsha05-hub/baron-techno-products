import React, { useState } from 'react'
import { Droplets } from 'lucide-react'

export default function SmartImage({ src, alt, className = '', fallbackLabel = '' }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div className={`smart-img-fallback ${className}`} role="img" aria-label={alt}>
        <Droplets size={34} />
        <span>{fallbackLabel || alt || 'Baron Techno Products'}</span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}
