import { ArrowRight, Check, Coffee, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../../features/cart/CartContext'
import { formatRupiah } from '../../lib/formatters'
import type { Product } from '../../types'
import { Badge, Button } from '../ui'
import { StarRating } from './StarRating'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)
  const [imgError, setImgError] = useState(false)

  const activeVariants = (product.variants ?? []).filter((v) => v.isActive)
  const inStockVariants = activeVariants.filter((v) => v.stock > 0)
  const hasMultipleVariants = activeVariants.length > 1
  const outOfStock = !product.isActive || inStockVariants.length === 0

  const minPrice =
    activeVariants.length > 0
      ? Math.min(...activeVariants.map((v) => v.price))
      : product.price

  const totalStock =
    activeVariants.length > 0
      ? activeVariants.reduce((sum, v) => sum + v.stock, 0)
      : product.stock

  const weightLabel =
    activeVariants.length > 0
      ? activeVariants.map((v) => `${v.weightGram}g`).join(' · ')
      : null

  const handleAddSingleVariant = () => {
    const variant = inStockVariants[0]
    if (!product.isActive || !variant) return
    addItem(product, variant, 1)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1200)
  }

  return (
    <>
    <article className="group flex flex-col overflow-hidden rounded-[16px] bg-surface transition-[transform,box-shadow] duration-[var(--duration-normal)] ease-[var(--ease-standard)] hover:shadow-[var(--shadow-button-strong)]">
      <Link
        to={`/products/${product.id}`}
        className="relative block aspect-[4/3] w-full overflow-hidden rounded-t-[16px] bg-surface-warm"
      >
        {product.imageUrl && !imgError ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-[var(--duration-slow)] ease-[var(--ease-standard)] [@media(hover:hover)]:group-hover:scale-[1.035]"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-primary/50">
            <Coffee className="h-12 w-12" />
            <span className="text-xs font-medium text-text-secondary">
              Foto belum tersedia
            </span>
          </div>
        )}
        {outOfStock && (
          <div className="absolute top-3 left-3">
            <Badge variant="danger">Stok Habis</Badge>
          </div>
        )}
        {!outOfStock && <div className="absolute top-3 right-3 flex flex-col items-end gap-2"><Badge variant="primary">{product.description?.split('·')[0]?.trim() || 'Nusantara'}</Badge>{hasMultipleVariants && <Badge variant="default">{activeVariants.length} gramasi</Badge>}{totalStock <= 10 && <Badge variant="warning">Stok menipis</Badge>}</div>}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-6" aria-live="polite">
        <Link
          to={`/products/${product.id}`}
          className="text-[22px] leading-snug font-semibold text-text-primary transition-colors hover:text-primary"
        >
          {product.name}
        </Link>

        {product.description ? (
          <p className="line-clamp-2 text-sm text-text-secondary">
            {product.description}
          </p>
        ) : (
          <p className="text-sm text-text-secondary">
            Biji kopi pilihan Nusantara.
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <p className="font-mono text-lg font-semibold text-primary">
            {hasMultipleVariants ? `Mulai ${formatRupiah(minPrice)}` : formatRupiah(minPrice)}
          </p>
          <StarRating
            rating={product.averageRating}
            reviewCount={product.reviewCount}
            size="sm"
          />
        </div>

        <div className="flex min-h-11 items-center justify-between gap-2 border-t border-border-subtle pt-2 text-[13px] text-text-secondary">
          <span>{weightLabel ?? 'Varian belum diatur'}</span>
          <span className={`font-medium ${totalStock <= 10 ? 'text-warning-text' : 'text-success-text'}`}>{outOfStock ? 'Habis' : totalStock <= 10 ? `Menipis · ${totalStock}` : `Stok · ${totalStock}`}</span>
        </div>

        {hasMultipleVariants ? (
          <Link to={`/products/${product.id}`} className="mt-1">
            <Button
              variant="outline"
              size="sm"
              fullWidth
              disabled={outOfStock}
              className="rounded-[10px] hover:bg-primary hover:text-white"
            >
              {outOfStock ? (
                'Stok Habis'
              ) : (
                <>
                  Pilih Gramasi
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </Link>
        ) : (
          <Button
            variant={added ? 'secondary' : 'outline'}
            size="sm"
            fullWidth
            disabled={outOfStock}
            onClick={handleAddSingleVariant}
            className="mt-1 min-h-11 rounded-[10px] hover:bg-primary hover:text-white"
          >
            {outOfStock ? (
              'Stok Habis'
            ) : added ? (
              <>
                <Check className="h-4 w-4" />
                Ditambahkan
              </>
            ) : (
              <>
                Tambah ke Keranjang
                <Plus className="h-4 w-4" />
              </>
            )}
          </Button>
        )}
      </div>
    </article>
    {added && <div role="status" aria-live="polite" className="fixed inset-x-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-sm rounded-xl border border-success-text/20 bg-success-bg px-4 py-3 text-center text-sm font-semibold text-success-text shadow-[var(--shadow-button-strong)] md:hidden">✓ Ditambahkan ke keranjang</div>}
    </>
  )
}
