import { ArrowLeft, Coffee, RotateCcw, Search } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../../components/shared/EmptyState'
import { ErrorState } from '../../components/shared/ErrorState'
import { ProductCard } from '../../components/shared/ProductCard'
import { ProductGridSkeleton } from '../../components/shared/ProductGridSkeleton'
import { Input } from '../../components/ui'
import { productsApi } from '../../features/products/products.api'
import { getApiErrorMessage } from '../../lib/apiClient'
import type { Product } from '../../types'

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [originFilter, setOriginFilter] = useState('Semua daerah')
  const [sortBy, setSortBy] = useState('newest')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await productsApi.getCatalog()
      setProducts(data)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat katalog produk.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadProducts()
  }, [loadProducts])

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const result = products.filter(
      (p) =>
        (!q || p.name.toLowerCase().includes(q) || (p.description ?? '').toLowerCase().includes(q)) &&
        (originFilter === 'Semua daerah' || (p.description ?? '').toLowerCase().includes(originFilter.toLowerCase())),
    )
    return result.sort((a, b) => sortBy === 'price-low' ? Math.min(...(a.variants ?? []).map((v) => v.price), a.price) - Math.min(...(b.variants ?? []).map((v) => v.price), b.price) : sortBy === 'price-high' ? Math.min(...(b.variants ?? []).map((v) => v.price), b.price) - Math.min(...(a.variants ?? []).map((v) => v.price), a.price) : sortBy === 'rating' ? (b.averageRating ?? 0) - (a.averageRating ?? 0) : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [products, searchQuery, originFilter, sortBy])

  const origins = useMemo(() => ['Semua daerah', ...new Set(products.map((p) => (p.description ?? '').split('·')[0]?.trim()).filter((origin): origin is string => Boolean(origin)))], [products])

  return (
    <div>
      {/* Header Banner — Figma 02 • Products */}
      <section className="border-b border-border bg-surface-subtle">
        <div className="page-shell py-10 sm:py-14">
          <h1 className="max-w-[15ch] text-[length:var(--text-h1)] font-bold text-text-primary">Green beans dari berbagai daerah.</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">Biji mentah pilihan Indonesia. Bandingkan origin, gramasi, dan karakter sebelum menentukan cara olah Anda.</p>
        </div>
      </section>

      <section className="page-shell py-10 sm:py-14 lg:py-16">
        <div className="mb-5 flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold text-text-primary">Katalog biji</h2>
            {!loading && !error && (
              <p className="mt-1 text-sm text-text-secondary">
                {filteredProducts.length} produk tersedia
              </p>
            )}
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-text-secondary" />
            <Input
              type="search"
              placeholder="Cari nama atau deskripsi kopi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11"
            />
          </div>
        </div>

        <div className="mb-8 flex flex-col gap-4 border-b border-border-subtle pb-6">
          <div className="flex flex-wrap gap-2" aria-label="Filter daerah asal">{origins.map((origin) => <button key={origin} type="button" onClick={() => setOriginFilter(origin)} aria-pressed={originFilter === origin} className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-[color,background-color,border-color] duration-[var(--duration-fast)] ${originFilter === origin ? 'border-accent bg-accent text-white' : 'border-border bg-surface-elevated text-text-secondary hover:border-accent hover:text-accent'}`}>{origin}</button>)}</div>
          <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-text-secondary">Urutkan
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="min-h-11 rounded-[var(--radius-md)] border border-border bg-surface-elevated px-3 text-text-primary outline-none focus:border-accent">
              <option value="newest">Terbaru</option><option value="price-low">Harga Terendah</option><option value="price-high">Harga Tertinggi</option><option value="rating">Rating Tertinggi</option>
            </select>
          </label>
        </div>

        {loading ? (
          <ProductGridSkeleton count={6} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadProducts} />
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            icon={<Coffee className="h-7 w-7" />}
            title={
              searchQuery.trim()
                ? 'Produk Tidak Ditemukan'
                : 'Belum Ada Produk Aktif'
            }
            description={
              searchQuery.trim() || originFilter !== 'Semua daerah'
                ? `Belum ada biji kopi yang cocok dengan pencarian atau filter daerah yang dipilih.`
                : 'Katalog produk saat ini masih kosong.'
            }
            action={searchQuery.trim() || originFilter !== 'Semua daerah' ? <button type="button" onClick={() => { setSearchQuery(''); setOriginFilter('Semua daerah') }} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"><RotateCcw className="h-4 w-4" />Hapus pencarian dan filter</button> : undefined}
          />
        ) : (
          <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <div className="mt-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[15px] font-medium text-primary-hover transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
        </div>
      </section>
    </div>
  )
}
