import { ArrowRight, Leaf, PackageCheck, Sprout } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../../components/shared/EmptyState'
import { ErrorState } from '../../components/shared/ErrorState'
import { LocalImage } from '../../components/shared/LocalImage'
import { ProductCard } from '../../components/shared/ProductCard'
import { ProductGridSkeleton } from '../../components/shared/ProductGridSkeleton'
import { Button } from '../../components/ui'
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
      setProducts((await productsApi.getCatalog()).slice(0, 3))
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat produk unggulan.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void loadProducts() }, [loadProducts])

  return <div>
    <section className="overflow-hidden bg-surface-subtle">
      <div className="page-shell grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14 lg:py-20">
        <div className="relative z-10 max-w-2xl">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-accent"><Sprout className="h-4 w-4" /> Biji mentah Nusantara · belum disangrai</p>
          <h1 className="max-w-[13ch] text-[length:var(--text-h1)] font-bold text-text-primary">Kenali asal. Pilih green beans Anda.</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-text-secondary">Biji kopi pilihan dari kebun Indonesia, disortasi dan dikemas untuk Anda olah sesuai metode seduh sendiri.</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link to="/products"><Button size="lg" className="min-h-12 px-6">Lihat koleksi <ArrowRight className="h-4 w-4" /></Button></Link>
            <Link to="/asal-kopi" className="inline-flex min-h-12 items-center px-3 text-sm font-semibold text-primary hover:underline">Cerita asal biji</Link>
          </div>
          <div className="mt-9 grid max-w-lg grid-cols-3 divide-x divide-border border-y border-border py-4">
            <div className="pr-3"><p className="font-mono text-lg font-semibold text-primary">3</p><p className="mt-1 text-xs leading-snug text-text-secondary">daerah pilihan</p></div>
            <div className="px-3"><p className="font-mono text-lg font-semibold text-primary">200–1k</p><p className="mt-1 text-xs leading-snug text-text-secondary">gramasi tersedia</p></div>
            <div className="pl-3"><p className="font-mono text-lg font-semibold text-primary">Raw</p><p className="mt-1 text-xs leading-snug text-text-secondary">belum disangrai</p></div>
          </div>
        </div>
        <div className="relative lg:-mr-10">
          <LocalImage src="/images/hero-green-beans.jpg" alt="Biji kopi mentah Nusantara" title="Green beans Nusantara" description="Foto biji kopi mentah pilihan dari Nusantara." className="aspect-[1.08/1] w-full rounded-[20px] sm:aspect-[1.25/1] lg:aspect-[0.94/1]" />
          <div className="absolute -bottom-3 left-3 max-w-[230px] rounded-xl border border-border bg-surface-elevated p-4 shadow-[var(--shadow-button-strong)] sm:bottom-6 sm:-left-8"><p className="text-xs font-semibold text-accent">Dari kebun ke rumah</p><p className="mt-1 text-sm font-medium text-text-primary">Disortasi rapi, dikemas aman.</p></div>
        </div>
      </div>
    </section>

    <section className="page-shell py-14 sm:py-18 lg:py-20">
      <div className="mb-7 flex items-end justify-between gap-5 border-b border-border pb-5"><div><h2 className="text-[length:var(--text-h2)] font-bold text-text-primary">Biji pilihan minggu ini</h2><p className="mt-2 text-sm text-text-secondary">Lihat karakter dan pilihan gramasi tiap asal.</p></div><Link to="/products" className="hidden min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-primary hover:underline sm:inline-flex">Semua produk <ArrowRight className="h-4 w-4" /></Link></div>
      {loading ? <ProductGridSkeleton /> : error ? <ErrorState message={error} onRetry={loadProducts} /> : products.length === 0 ? <EmptyState title="Belum ada biji aktif" description="Koleksi green beans akan tampil di sini." /> : <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>}
    </section>

    <section className="border-y border-border bg-surface-elevated">
      <div className="page-shell grid gap-8 py-14 sm:py-18 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:gap-16 lg:py-20">
        <div className="relative"><LocalImage src="/images/perkebunan-kopi-indonesia.jpg" alt="Kebun kopi di dataran tinggi Indonesia" title="Perkebunan Kopi Indonesia" description="Foto kebun kopi di dataran tinggi Indonesia." className="aspect-[1.5/1] w-full" /><p className="mt-3 text-xs text-text-muted">Kebun kecil, kondisi tumbuh yang khas, dan proses pascapanen setempat.</p></div>
        <div className="lg:py-8"><h2 className="max-w-[14ch] text-[length:var(--text-h2)] font-bold text-text-primary">Setiap daerah meninggalkan jejak pada bijinya.</h2><p className="mt-5 max-w-lg leading-relaxed text-text-secondary">Gayo, Toraja, dan Kintamani punya ketinggian serta proses yang berbeda. Mulai dari informasi itu untuk menemukan green beans yang ingin Anda olah.</p><Link to="/asal-kopi" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">Jelajahi catatan asal <ArrowRight className="h-4 w-4" /></Link></div>
      </div>
    </section>

    <section className="page-shell py-14 sm:py-18 lg:py-20">
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-14"><div><h2 className="max-w-[14ch] text-[length:var(--text-h2)] font-bold text-text-primary">Biji mentah, pilihan ada di tangan Anda.</h2><p className="mt-4 max-w-lg leading-relaxed text-text-secondary">Kami menjaga proses sortasi dan pengemasan. Anda menentukan profil sangrai dan cara seduhnya.</p><div className="mt-7 space-y-4"><p className="flex items-center gap-3 text-sm text-text-primary"><Leaf className="h-5 w-5 text-accent" />Sortasi untuk mutu dan karakter asal</p><p className="flex items-center gap-3 text-sm text-text-primary"><PackageCheck className="h-5 w-5 text-accent" />Kemasan aman selama pengiriman</p></div></div><LocalImage src="/images/sortasi-pengemasan-biji.jpg" alt="Sortasi dan pengemasan biji kopi mentah" title="Sortasi biji pilihan" description="Foto proses sortasi atau pengemasan green beans." className="aspect-[1.55/1] w-full" /></div>
    </section>
  </div>
}
