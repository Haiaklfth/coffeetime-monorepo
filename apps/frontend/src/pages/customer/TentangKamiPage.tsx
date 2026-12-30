import { ArrowRight, Coffee, Heart, Leaf, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Card } from '../../components/ui'

const values = [
  {
    icon: Leaf,
    title: 'Asal yang berarti',
    description:
      'Mengenalkan kekayaan rasa dari Gayo, Toraja, dan Kintamani.',
  },
  {
    icon: Sparkles,
    title: 'Biji pilihan',
    description:
      'Menjaga karakter setiap kopi melalui perhatian pada proses.',
  },
  {
    icon: Heart,
    title: 'Ritual yang personal',
    description:
      'Membantu Anda menemukan kopi yang cocok untuk momen Anda.',
  },
]

export function TentangKamiPage() {
  return (
    <div>
      {/* Hero Section — Figma 10 • Tentang Kami */}
      <section className="bg-surface-warm">
        <div className="mx-auto grid max-w-[var(--spacing-container)] items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:px-[72px] lg:py-[72px]">
          <div className="flex flex-col items-start gap-6">
            <p className="text-[13px] font-semibold tracking-[0.12em] text-primary uppercase">
              Tentang Kami
            </p>
            <h1 className="text-4xl leading-[1.18] font-bold text-text-primary sm:text-5xl lg:text-[52px]">
              Lebih dari kopi. Sebuah waktu untuk diri.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
              CoffeeTime merayakan biji kopi Indonesia dan orang-orang di
              baliknya. Kami percaya, kopi yang baik membuat momen sehari-hari
              terasa lebih berarti.
            </p>
            <Link to="/products">
              <Button size="lg" className="h-[56px] rounded-[10px] px-8">
                Temukan Kopi Anda
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[16px] border border-border bg-gradient-to-br from-primary/15 via-surface-warm-strong to-primary/25 p-8">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface/90 text-primary shadow-[var(--shadow-button)]">
                <Coffee className="h-8 w-8" />
              </div>
              <p className="text-lg font-bold text-text-primary">
                Perhatian dalam Setiap Seduhan
              </p>
              <p className="max-w-xs text-sm text-text-secondary">
                Ilustrasi sementara untuk fotografi barista dari Figma.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Nilai / Langkah */}
      <section className="mx-auto max-w-[var(--spacing-container)] px-4 py-16 sm:px-6 lg:px-[72px] lg:py-[72px]">
        <h2 className="mb-8 text-3xl font-bold text-text-primary lg:text-[38px]">
          Perhatian, di setiap langkah.
        </h2>

        <div className="grid gap-6 md:grid-cols-3">
          {values.map(({ icon: Icon, title, description }) => (
            <Card key={title} className="flex flex-col gap-4 rounded-[16px] p-7">
              <div className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-surface-warm text-primary">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-text-primary">{title}</h3>
              <p className="text-sm leading-relaxed text-text-secondary">
                {description}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Penutup / Ritual */}
      <section className="border-t border-border bg-surface">
        <div className="mx-auto grid max-w-[var(--spacing-container)] items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:px-[72px] lg:py-[72px]">
          <div className="flex flex-col items-start gap-5">
            <p className="text-[13px] font-semibold tracking-[0.12em] text-primary uppercase">
              Seduh Perlahan. Nikmati Sepenuhnya.
            </p>
            <h2 className="text-3xl leading-tight font-bold text-text-primary lg:text-[38px]">
              Ada cerita di setiap cangkir.
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-text-secondary">
              Mulai pagi, jeda di tengah hari, atau percakapan yang panjang.
              Temukan teman untuk setiap CoffeeTime Anda.
            </p>
            <Link to="/products">
              <Button size="lg" className="h-[54px] rounded-[10px] px-8">
                Belanja Sekarang
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="flex aspect-[5/3] w-full items-center justify-center overflow-hidden rounded-[16px] border border-border bg-gradient-to-br from-surface-warm via-surface-warm-strong to-primary/20 p-8">
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface/90 text-primary shadow-[var(--shadow-button)]">
                <Coffee className="h-8 w-8" />
              </div>
              <p className="text-lg font-bold text-text-primary">
                Ritual Sehari-hari
              </p>
              <p className="max-w-xs text-sm text-text-secondary">
                Ilustrasi sementara untuk fotografi cangkir dan biji kopi dari
                Figma.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
