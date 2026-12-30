import { ArrowRight, Coffee, Mountain, Sprout } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Card } from '../../components/ui'

const coffeeOrigins = [
  {
    number: '01',
    name: 'Gayo',
    region: 'Aceh, Sumatra',
    description:
      'Dataran tinggi yang sejuk menghadirkan aroma floral, rasa fruity, dan body medium.',
    cta: 'Lihat Gayo',
  },
  {
    number: '02',
    name: 'Toraja',
    region: 'Sulawesi Selatan',
    description:
      'Pegunungan berkabut dengan karakter earthy, dark chocolate, dan body yang penuh.',
    cta: 'Lihat Toraja',
  },
  {
    number: '03',
    name: 'Kintamani',
    region: 'Bali',
    description:
      'Tanah vulkanik dengan karakter citrus, sentuhan karamel, dan body yang ringan.',
    cta: 'Lihat Kintamani',
  },
]

export function AsalKopiPage() {
  return (
    <div>
      {/* Hero Section — Figma 09 • Asal Kopi */}
      <section className="bg-surface-warm">
        <div className="mx-auto grid max-w-[var(--spacing-container)] items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:px-[72px] lg:py-[72px]">
          <div className="flex flex-col items-start gap-6">
            <p className="text-[13px] font-semibold tracking-[0.12em] text-primary uppercase">
              Asal Kopi
            </p>
            <h1 className="text-4xl leading-[1.18] font-bold text-text-primary sm:text-5xl lg:text-[52px]">
              Satu Nusantara. Beragam rasa.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
              Tanah, iklim, dan tradisi memberi setiap kopi karakternya sendiri.
              Temukan perjalanan dari kebun Indonesia hingga cangkir Anda.
            </p>
            <Link to="/products">
              <Button size="lg" className="h-[56px] rounded-[10px] px-8">
                Jelajahi Produk
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="flex aspect-[3/2] w-full items-center justify-center overflow-hidden rounded-[16px] border border-border bg-gradient-to-br from-primary/15 via-surface-warm-strong to-primary/25 p-8">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface/90 text-primary shadow-[var(--shadow-button)]">
                <Mountain className="h-8 w-8" />
              </div>
              <p className="text-lg font-bold text-text-primary">
                Dataran Tinggi Indonesia
              </p>
              <p className="max-w-xs text-sm text-text-secondary">
                Ilustrasi sementara untuk fotografi perkebunan kopi dari Figma.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tiga Asal Kopi */}
      <section className="mx-auto max-w-[var(--spacing-container)] px-4 py-16 sm:px-6 lg:px-[72px] lg:py-[72px]">
        <h2 className="mb-8 text-3xl font-bold text-text-primary lg:text-[38px]">
          Kenali tanah di balik rasa.
        </h2>

        <div className="grid gap-6 md:grid-cols-3">
          {coffeeOrigins.map((origin) => (
            <Card
              key={origin.number}
              className="flex flex-col gap-4 rounded-[16px] p-7 transition-shadow hover:shadow-md"
            >
              <span className="text-sm font-semibold text-primary">
                {origin.number}
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="text-2xl font-bold text-text-primary">
                  {origin.name}
                </h3>
                <p className="text-sm font-medium text-text-secondary">
                  {origin.region}
                </p>
              </div>
              <p className="flex-1 text-sm leading-relaxed text-text-secondary">
                {origin.description}
              </p>
              <Link to="/products" className="mt-2">
                <Button
                  variant="outline"
                  size="md"
                  fullWidth
                  className="rounded-[10px]"
                >
                  {origin.cta}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </section>

      {/* Dari Kebun ke Cangkir */}
      <section className="border-t border-border bg-surface">
        <div className="mx-auto grid max-w-[var(--spacing-container)] items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:px-[72px] lg:py-[72px]">
          <div className="flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-[16px] border border-border bg-gradient-to-br from-surface-warm via-surface-warm-strong to-primary/20 p-8">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface/90 text-primary shadow-[var(--shadow-button)]">
                <Sprout className="h-8 w-8" />
              </div>
              <p className="text-lg font-bold text-text-primary">
                Buah Kopi Pilihan
              </p>
              <p className="max-w-xs text-sm text-text-secondary">
                Ilustrasi sementara untuk fotografi buah kopi dari Figma.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-5">
            <p className="text-[13px] font-semibold tracking-[0.12em] text-primary uppercase">
              Dari Kebun ke Cangkir
            </p>
            <h2 className="text-3xl leading-tight font-bold text-text-primary lg:text-[38px]">
              Berawal dari buah yang dipilih dengan hati.
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-text-secondary">
              Buah kopi yang matang dipetik dan diproses untuk menjaga karakter
              alaminya. Setiap tahap punya peran dalam rasa yang Anda nikmati.
            </p>
            <Link to="/products">
              <Button
                variant="outline"
                size="lg"
                className="h-[54px] rounded-[10px] px-7"
              >
                <Coffee className="h-4 w-4" />
                Temukan Kopi Favorit
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
