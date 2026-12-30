import { ArrowLeft, Coffee, Search } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../../components/shared/EmptyState'
import { ErrorState } from '../../components/shared/ErrorState'
import { ProductCard } from '../../components/shared/ProductCard'
import { Input, LoadingSpinner } from '../../components/ui'
import { productsApi } from '../../features/products/products.api'
import { getApiErrorMessage } from '../../lib/apiClient'
import type { Product } from '../../types'

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [searchQuery, setSearchQuery] = useState('')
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
    if (!q) return products
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q),
    )
  }, [products, searchQuery])

  return (
    <div>
      {/* Header Banner — Figma 02 • Products */}
      <section className="bg-surface-warm">
        <div className="mx-auto flex max-w-[var(--spacing-container)] flex-col gap-3 px-4 py-14 sm:px-6 lg:px-[72px] lg:py-[72px]">
          <p className="text-[13px] font-semibold tracking-[0.12em] text-primary uppercase">
            Koleksi Kopi Nusantara
          </p>
          <h1 className="text-3xl font-bold text-text-primary sm:text-4xl lg:text-[47px]">
            Temukan karakter kopi Anda.
          </h1>
          <p className="max-w-2xl text-base text-text-secondary sm:text-lg">
            Biji kopi pilihan dari berbagai daerah di Indonesia. Perhatian yang
            sama pada setiap biji.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[var(--spacing-container)] px-4 py-12 sm:px-6 lg:px-[72px] lg:py-[72px]">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold text-text-primary">
              Semua Produk
            </h2>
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

        {loading ? (
          <LoadingSpinner label="Memuat katalog produk..." />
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
              searchQuery.trim()
                ? `Tidak ada produk yang cocok dengan kata kunci "${searchQuery}".`
                : 'Katalog produk saat ini masih kosong.'
            }
          />
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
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
