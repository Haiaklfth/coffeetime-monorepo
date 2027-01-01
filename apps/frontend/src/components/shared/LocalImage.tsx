import { ImageOff } from 'lucide-react'
import { useState } from 'react'

interface LocalImageProps {
  src: string
  alt: string
  title: string
  description?: string
  className: string
}

export function LocalImage({ src, alt, title, description, className }: LocalImageProps) {
  const [failed, setFailed] = useState(false)

  return (
    <div className={`relative overflow-hidden rounded-[16px] border border-border bg-gradient-to-br from-primary/15 via-surface-warm-strong to-primary/25 ${className}`}>
      {!failed ? (
        <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <div className="flex h-full min-h-48 flex-col items-center justify-center gap-3 p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface/90 text-primary shadow-[var(--shadow-button)]"><ImageOff className="h-8 w-8" /></div>
          <p className="text-lg font-bold text-text-primary">{title}</p>
          <p className="max-w-xs text-sm text-text-secondary">{description ?? 'Foto lokal akan tampil setelah file ditambahkan ke folder images.'}</p>
        </div>
      )}
    </div>
  )
}
