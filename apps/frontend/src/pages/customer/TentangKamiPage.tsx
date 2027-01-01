import { ArrowRight, Heart, Leaf, PackageCheck, Sprout } from 'lucide-react'
import { Link } from 'react-router-dom'
import { LocalImage } from '../../components/shared/LocalImage'
import { Button } from '../../components/ui'

const values = [
  { number: '01', icon: Sprout, title: 'Asal yang jelas', description: 'Mengenalkan biji dari Gayo, Toraja, Kintamani, dan daerah Nusantara lainnya.' },
  { number: '02', icon: Leaf, title: 'Kurasi yang cermat', description: 'Memperhatikan mutu biji mentah dan proses pascapanen yang membentuk karakternya.' },
  { number: '03', icon: PackageCheck, title: 'Dijaga sampai tiba', description: 'Mengemas green beans dengan aman agar perjalanan dari kami ke rumah tetap terjaga.' },
]

export function TentangKamiPage() {
  return (
    <div>
      <section className="bg-surface-subtle">
        <div className="page-shell grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-2 lg:gap-14 lg:py-20">
          <div className="max-w-2xl">
            <p className="mb-4 text-sm font-semibold text-accent">Tentang CoffeeTime</p>
            <h1 className="max-w-[13ch] text-[length:var(--text-h1)] font-bold text-text-primary">Kami mengenal biji sebelum sampai ke cangkir.</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-text-secondary">
              CoffeeTime merayakan green beans Nusantara dan orang-orang di baliknya. Kami memilih biji mentah dengan perhatian pada asal, sortasi, dan pengemasan, agar Anda bisa menentukan proses berikutnya sendiri.
            </p>
            <Link to="/products" className="mt-7 inline-flex"><Button size="lg" className="min-h-12 px-6">Kenali koleksi biji <ArrowRight className="h-4 w-4" /></Button></Link>
          </div>
          <div className="mx-auto aspect-[4/3] w-full max-w-[520px] max-h-[420px] overflow-hidden rounded-[var(--radius-xl)]">
            <LocalImage
              src="/images/tentang-kami-kurasi.jpg"
              alt="Kurasi biji kopi mentah pilihan Nusantara"
              title="Kurasi Biji Nusantara"
              description="Foto proses pemilihan dan kurasi biji kopi mentah CoffeeTime."
              className="h-full w-full max-h-[420px]"
            />
          </div>
        </div>
      </section>

      <section className="page-shell py-14 sm:py-18 lg:py-20">
        <div className="grid gap-7 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="max-w-[12ch] text-[length:var(--text-h2)] font-bold text-text-primary">Perhatian, di setiap langkah.</h2>
            <p className="mt-4 max-w-sm leading-relaxed text-text-secondary">Pilihan kami berangkat dari cerita asal, lalu berlanjut ke cara biji dirawat dan dikirim.</p>
          </div>
          <div className="divide-y divide-border border-y border-border">
            {values.map(({ number, icon: Icon, title, description }) => (
              <article key={number} className="grid gap-3 py-6 sm:grid-cols-[52px_1fr] sm:gap-5 sm:py-7">
                <div className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2"><span className="font-mono text-xs text-text-muted">{number}</span><Icon className="h-5 w-5 text-accent" aria-hidden="true" /></div>
                <div><h3 className="text-xl font-semibold text-text-primary">{title}</h3><p className="mt-2 max-w-2xl leading-relaxed text-text-secondary">{description}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-surface-elevated">
        <div className="page-shell grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
          <div className="mx-auto aspect-[4/3] w-full max-w-[520px] max-h-[420px] overflow-hidden rounded-[var(--radius-xl)]">
            <LocalImage
              src="/images/tentang-kami-ritual.jpg"
              alt="Green beans Nusantara dalam perjalanan menuju ritual kopi"
              title="Cerita Green Beans"
              description="Foto biji kopi mentah dan momen persiapan kopi sehari-hari."
              className="h-full w-full max-h-[420px]"
            />
          </div>
          <div className="max-w-xl">
            <p className="flex items-center gap-2 text-sm font-semibold text-accent"><Heart className="h-4 w-4" /> Dari biji ke momen Anda</p>
            <h2 className="mt-3 text-[length:var(--text-h2)] font-bold text-text-primary">Pilihan proses, milik Anda.</h2>
            <p className="mt-4 leading-relaxed text-text-secondary">
              Produk CoffeeTime adalah biji kopi mentah, bukan kopi sangrai atau siap seduh. Saat tiba waktu sangrai dan cangkir, Anda yang menentukan profil dan cara olahnya. Kami membantu menghadirkan biji dari berbagai tanah Nusantara untuk memulai cerita itu.
            </p>
            <Link to="/asal-kopi" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">Baca cerita asal kopi <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>
    </div>
  )
}
