import { ArrowRight, Coffee, Leaf, Mountain, Package } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../../components/shared/EmptyState'
import { ErrorState } from '../../components/shared/ErrorState'
import { ProductCard } from '../../components/shared/ProductCard'
import { Button, LoadingSpinner } from '../../components/ui'
import { productsApi } from '../../features/products/products.api'
import { getApiErrorMessage } from '../../lib/apiClient'
import type { Product } from '../../types'

export function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await productsApi.getCatalog()
      setProducts(data.slice(0, 3))
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat produk unggulan.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadProducts()
  }, [loadProducts])

  return (
    <div>
      {/* Hero Section — Figma 01 • Homepage */}
      <section className="bg-surface-warm">
        <div className="mx-auto grid max-w-[var(--spacing-container)] items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:px-[72px] lg:py-[72px]">
          <div className="flex flex-col items-start gap-6">
            <p className="text-[13px] font-semibold tracking-[0.12em] text-primary uppercase">
              Kopi Indonesia, Sepenuh Hati
            </p>
            <h1 className="text-4xl leading-[1.18] font-bold text-text-primary sm:text-5xl lg:text-[54px]">
              Nikmati Biji Kopi Premium dari Nusantara
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
              Pilihan biji kopi terbaik dengan cita rasa khas Indonesia. Dari
              petani lokal langsung ke cangkir Anda.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link to="/products">
                <Button size="lg" className="h-[56px] rounded-[10px] px-8">
                  Belanja Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/asal-kopi">
                <Button
                  variant="outline"
                  size="lg"
                  className="h-[56px] rounded-[10px] px-8"
                >
                  Jelajahi Asal Kopi
                </Button>
              </Link>
            </div>
            <p className="text-[13px] text-text-secondary">
              200g per kemasan / Dipanggang dengan penuh perhatian
            </p>
          </div>

          <div className="relative flex aspect-[657/522] w-full items-center justify-center overflow-hidden rounded-[16px] border border-border bg-gradient-to-br from-primary/15 via-surface-warm-strong to-primary/25 p-8">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-surface/90 text-primary shadow-[var(--shadow-button)]">
                <Coffee className="h-10 w-10" />
              </div>
              <p className="text-xl font-bold text-text-primary">
                Ritual Kopi Nusantara
              </p>
              <p className="max-w-xs text-sm text-text-secondary">
                Aset fotografi hero dari Figma akan dipasang setelah file gambar
                disimpan secara lokal.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products — Figma 01 • Homepage (max 3 dari API) */}
      <section className="mx-auto max-w-[var(--spacing-container)] px-4 py-16 sm:px-6 lg:px-[72px] lg:py-[72px]">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-2">
            <p className="text-[13px] font-semibold tracking-[0.12em] text-primary uppercase">
              Pilihan CoffeeTime
            </p>
            <h2 className="text-3xl font-bold text-text-primary lg:text-[38px]">
              Tiga asal. Tiga karakter istimewa.
            </h2>
          </div>
          <Link to="/products">
            <Button variant="outline" size="lg" className="rounded-[10px]">
              Lihat Semua Produk
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Memuat produk unggulan..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadProducts} />
        ) : products.length === 0 ? (
          <EmptyState
            icon={<Coffee className="h-7 w-7" />}
            title="Belum Ada Produk Tersedia"
            description="Saat ini belum ada produk aktif di katalog. Silakan kembali lagi nanti."
          />
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Asal Kopi • Dari kebun ke cangkir — Figma 01 • Homepage (107:174) */}
      <section className="bg-surface-warm">
        <div className="mx-auto grid max-w-[var(--spacing-container)] items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-[63px] lg:px-[72px] lg:py-[72px]">
          <div className="flex aspect-[616.5/382.5] w-full items-center justify-center overflow-hidden rounded-[16px] border border-border bg-gradient-to-br from-primary/15 via-surface-warm-strong to-primary/25 p-8">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface/90 text-primary shadow-[var(--shadow-button)]">
                <Mountain className="h-8 w-8" />
              </div>
              <p className="text-lg font-bold text-text-primary">
                Perkebunan Kopi Indonesia
              </p>
              <p className="max-w-xs text-sm text-text-secondary">
                Aset fotografi perkebunan kopi dari Figma belum tersedia secara
                lokal.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-[22px]">
            <p className="text-[13.5px] font-semibold tracking-[0.06em] text-primary uppercase">
              Berakar di Nusantara
            </p>
            <h2 className="text-3xl leading-[1.3] font-bold text-text-primary lg:text-[38px]">
              Setiap daerah, cerita yang berbeda.
            </h2>
            <p className="max-w-[585px] text-base leading-[1.45] text-text-secondary sm:text-[18px]">
              Dari dataran tinggi Gayo, pegunungan Toraja, hingga tanah vulkanik
              Kintamani. Kenali tanah dan tradisi di balik setiap rasa.
            </p>
            <Link to="/asal-kopi">
              <Button
                size="lg"
                className="h-[56px] min-w-[247px] rounded-[10px] px-8"
              >
                Jelajahi Asal Kopi
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Tentang Kami • Dibuat dengan perhatian — Figma 01 • Homepage (107:182) */}
      <section className="bg-bg">
        <div className="mx-auto grid max-w-[var(--spacing-container)] items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-[63px] lg:px-[72px] lg:py-[72px]">
          <div className="flex flex-col items-start gap-[22px]">
            <p className="text-[13.5px] font-semibold tracking-[0.06em] text-primary uppercase">
              Tentang CoffeeTime
            </p>
            <h2 className="text-3xl leading-[1.3] font-bold text-text-primary lg:text-[38px]">
              Kopi yang baik dimulai dari kepedulian.
            </h2>
            <p className="max-w-[585px] text-base leading-[1.45] text-text-secondary sm:text-[18px]">
              Kami merayakan kopi Indonesia melalui biji pilihan dan perhatian
              pada setiap proses. Untuk ritual sederhana yang terasa lebih
              berarti.
            </p>
            <Link to="/tentang-kami">
              <Button
                variant="outline"
                size="lg"
                className="h-[56px] min-w-[247px] rounded-[10px] px-8"
              >
                Kenali CoffeeTime
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="flex aspect-[616.5/382.5] w-full items-center justify-center overflow-hidden rounded-[16px] border border-border bg-gradient-to-br from-surface-warm via-surface-warm-strong to-primary/20 p-8">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface/90 text-primary shadow-[var(--shadow-button)]">
                <Coffee className="h-8 w-8" />
              </div>
              <p className="text-lg font-bold text-text-primary">
                Barista Menyeduh Kopi
              </p>
              <p className="max-w-xs text-sm text-text-secondary">
                Aset fotografi barista dari Figma belum tersedia secara lokal.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values / Story strip */}
      <section className="border-t border-border bg-surface">
        <div className="mx-auto grid max-w-[var(--spacing-container)] gap-6 px-4 py-14 sm:grid-cols-3 sm:px-6 lg:px-[72px]">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-surface-warm text-primary">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-text-primary">Biji Pilihan Lokal</h3>
              <p className="mt-1 text-sm text-text-secondary">
                Dikurasi langsung dari petani kopi berbagai daerah di Nusantara.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-surface-warm text-primary">
              <Coffee className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-text-primary">Sangrai Terjaga</h3>
              <p className="mt-1 text-sm text-text-secondary">
                Dipanggang dengan perhatian untuk mempertahankan aroma dan cita rasa.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-surface-warm text-primary">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-text-primary">Pengiriman Aman</h3>
              <p className="mt-1 text-sm text-text-secondary">
                Dikemas rapat agar kesegaran kopi tetap terjaga hingga sampai di rumah.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
