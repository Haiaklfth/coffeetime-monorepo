import { ArrowRight, Sprout } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { LocalImage } from '../../components/shared/LocalImage'
import { ProductCard } from '../../components/shared/ProductCard'
import { ProductGridSkeleton } from '../../components/shared/ProductGridSkeleton'
import { Button } from '../../components/ui'
import { productsApi } from '../../features/products/products.api'
import type { Product } from '../../types'

const origins = [
  { name: 'Gayo', region: 'Aceh · Sumatra', altitude: '1.200–1.700 mdpl', process: 'Washed · natural', harvest: 'Oktober–Maret', lot: 'ACE-GAYO', notes: 'Floral, buah sitrus, dan manis madu dengan body yang seimbang.', taste: [78, 62, 72] },
  { name: 'Toraja', region: 'Sulawesi Selatan', altitude: '1.400–2.100 mdpl', process: 'Wet hulled', harvest: 'Mei–September', lot: 'SUL-TORAJA', notes: 'Rempah, kakao, dan body penuh yang berkembang di dataran tinggi.', taste: [55, 86, 68] },
  { name: 'Kintamani', region: 'Bali', altitude: '1.000–1.500 mdpl', process: 'Washed · natural', harvest: 'Mei–Agustus', lot: 'BAL-KINTA', notes: 'Sitrus segar, karamel, dan rasa manis lembut dari tanah vulkanik.', taste: [88, 58, 80] },
]

export function AsalKopiPage() {
  const [selected, setSelected] = useState(0)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const origin = origins[selected]
  const related = useMemo(() => products.filter((product) => (product.description ?? '').toLowerCase().includes(origin.name.toLowerCase())), [products, origin.name])

  useEffect(() => {
    void productsApi.getCatalog().then(setProducts).catch(() => setProducts([])).finally(() => setLoading(false))
  }, [])

  return <div>
    <section className="bg-surface-subtle"><div className="page-shell grid gap-8 py-12 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:gap-14 lg:py-20">
      <div className="max-w-2xl"><p className="mb-4 text-sm font-semibold text-accent">Catatan origin / Nusantara</p><h1 className="max-w-[13ch] text-[length:var(--text-h1)] font-bold text-text-primary">Asal tumbuh membentuk karakter biji.</h1><p className="mt-5 max-w-xl text-lg leading-relaxed text-text-secondary">Telusuri ketinggian kebun, proses pascapanen, dan profil rasa dari green beans Indonesia.</p><Link to="/products" className="mt-7 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">Lihat biji yang tersedia <ArrowRight className="h-4 w-4" /></Link></div>
      <LocalImage src="/images/dataran-tinggi-indonesia.jpg" alt="Dataran tinggi perkebunan kopi Indonesia" title="Dataran Tinggi Indonesia" description="Foto lanskap dataran tinggi Indonesia." className="aspect-[1.45/1] w-full lg:translate-y-8" />
    </div></section>

    <section className="page-shell py-14 sm:py-18 lg:py-20">
      <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:gap-16">
        <div><h2 className="text-2xl font-bold text-text-primary">Pilih daerah</h2><p className="mt-2 text-sm leading-relaxed text-text-secondary">Bandingkan informasi kebun dan karakter green beans.</p><div className="mt-6 flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible" role="tablist" aria-label="Pilih asal kopi">{origins.map((item, index) => <button key={item.name} type="button" role="tab" aria-selected={selected === index} onClick={() => setSelected(index)} className={`relative min-h-11 shrink-0 border-b-2 px-4 text-left text-sm font-semibold transition-colors duration-[var(--duration-normal)] ease-[var(--ease-standard)] lg:w-full lg:px-3 ${selected === index ? 'border-accent text-accent' : 'border-transparent text-text-secondary hover:text-primary'}`}>{item.name}<span className="ml-2 font-mono text-xs text-text-muted">0{index + 1}</span>{selected === index && <span className="absolute inset-x-0 -bottom-0.5 h-0.5 origin-left animate-[tab-enter_180ms_var(--ease-standard)] bg-accent lg:hidden" />}</button>)}</div></div>
        <div role="tabpanel" key={origin.name} className="animate-[panel-enter_180ms_var(--ease-standard)]">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5"><div><p className="text-sm font-medium text-text-secondary">{origin.region}</p><h2 className="mt-1 text-[length:var(--text-h2)] font-bold text-text-primary">{origin.name}</h2></div><span className="font-mono text-xs tracking-wide text-text-muted">LOT / {origin.lot}</span></div>
          <div className="mt-2 divide-y divide-border">
            {[['Ketinggian kebun', origin.altitude], ['Pascapanen', origin.process], ['Musim panen', origin.harvest], ['Catatan karakter', origin.notes]].map(([label, value]) => <div key={label} className="grid gap-1 py-4 sm:grid-cols-[180px_1fr] sm:gap-5"><p className="text-xs font-semibold text-text-secondary">{label}</p><p className={`text-sm leading-relaxed text-text-primary ${label === 'Ketinggian kebun' ? 'font-mono' : ''}`}>{value}</p></div>)}
          </div>
          <div className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-3">{(['Acidity', 'Body', 'Sweetness'] as const).map((label, index) => <div key={label}><div className="mb-2 flex justify-between text-xs"><span className="font-semibold text-text-secondary">{label}</span><span className="font-mono text-text-primary">{origin.taste[index]} / 100</span></div><div className="h-1.5 overflow-hidden rounded-full bg-surface-subtle"><div className="h-full rounded-full bg-accent transition-[width] duration-[var(--duration-slow)] ease-[var(--ease-standard)]" style={{ width: `${origin.taste[index]}%` }} /></div></div>)}</div>
          <div className="mt-9 border-t border-border pt-6"><div className="mb-4 flex items-end justify-between gap-3"><h3 className="text-lg font-bold text-text-primary">Tersedia dari {origin.name}</h3><Link to="/products" className="text-xs font-semibold text-primary hover:underline">Semua origin</Link></div>{loading ? <ProductGridSkeleton count={2} /> : related.length ? <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2">{related.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <p className="border-l-2 border-accent py-2 pl-4 text-sm text-text-secondary">Belum ada green beans {origin.name} aktif di katalog.</p>}</div>
        </div>
      </div>
    </section>

    <section className="border-y border-border bg-surface-elevated"><div className="page-shell grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:py-20"><div className="order-2 lg:order-1"><p className="flex items-center gap-2 text-sm font-semibold text-accent"><Sprout className="h-4 w-4" /> Sesudah panen</p><h2 className="mt-3 max-w-[14ch] text-[length:var(--text-h2)] font-bold text-text-primary">Sortasi menjaga potensi asal.</h2><p className="mt-4 max-w-lg leading-relaxed text-text-secondary">Buah matang diproses menurut tradisi daerah. Green beans kemudian disortasi dan dikemas dengan cermat sebelum dikirim.</p><Link to="/products" className="mt-6 inline-block"><Button variant="outline" className="min-h-11">Jelajahi katalog <ArrowRight className="h-4 w-4" /></Button></Link></div><LocalImage src="/images/buah-kopi-pilihan.jpg" alt="Buah kopi terpilih untuk proses pascapanen" title="Buah Kopi Pilihan" description="Foto buah kopi matang pilihan." className="order-1 aspect-[1.55/1] w-full lg:order-2" /></div></section>
  </div>
}
