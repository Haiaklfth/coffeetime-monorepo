import { Link, Outlet } from 'react-router-dom'

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-text-primary">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-[var(--spacing-navbar)] max-w-[var(--spacing-container)] items-center justify-between px-4 sm:px-6 lg:px-[72px]">
          <Link to="/" className="flex items-center gap-2.5 text-primary">
            <span className="text-[28px] leading-none font-bold" aria-hidden="true">
              ◕
            </span>
            <span className="text-[22px] font-bold tracking-tight">CoffeeTime</span>
          </Link>
          <Link
            to="/"
            className="text-sm font-medium text-text-secondary transition-colors hover:text-primary"
          >
            ← Kembali ke toko
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <Outlet />
      </main>

      <footer className="bg-primary text-bg">
        <div className="mx-auto flex max-w-[var(--spacing-container)] flex-col items-center justify-center gap-2 px-6 py-10 sm:flex-row sm:justify-between lg:px-[72px]">
          <p className="text-[22px] font-bold">CoffeeTime</p>
          <p className="text-center text-sm opacity-90">
            Dari tanah Nusantara, untuk cangkir Anda.
          </p>
          <p className="text-xs opacity-80">© 2026 CoffeeTime</p>
        </div>
      </footer>
    </div>
  )
}
