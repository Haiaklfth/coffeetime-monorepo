import { LogOut, Menu, ShoppingCart, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../features/auth/AuthContext'
import { useCart } from '../../features/cart/CartContext'
import { Button } from '../ui'

const navItems = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/products', label: 'Produk' },
  { to: '/asal-kopi', label: 'Asal Kopi' },
  { to: '/tentang-kami', label: 'Tentang Kami' },
]

export function CustomerLayout() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const { totalItems } = useCart()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    setMobileMenuOpen(false)
    navigate('/')
  }

  const firstName = user?.name.split(' ')[0] ?? ''
  const initial = firstName.charAt(0).toUpperCase() || 'U'

  return (
    <div className="flex min-h-screen flex-col bg-bg text-text-primary">
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex h-[var(--spacing-navbar)] max-w-[var(--spacing-container)] items-center justify-between gap-4 px-4 sm:px-6 lg:px-[72px]">
          <Link to="/" className="flex shrink-0 items-center gap-2.5 text-primary">
            <span className="text-[28px] leading-none font-bold" aria-hidden="true">
              ◕
            </span>
            <span className="text-[22px] font-bold tracking-tight">CoffeeTime</span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Navigasi utama">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `text-[15px] whitespace-nowrap transition-colors ${
                    isActive
                      ? 'font-semibold text-primary'
                      : 'font-normal text-text-secondary hover:text-primary'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3 sm:gap-5">
            <NavLink
              to="/search"
              className="hidden text-[15px] text-text-secondary transition-colors hover:text-primary sm:inline"
            >
              Cari
            </NavLink>

            <NavLink
              to="/cart"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 text-[15px] transition-colors ${
                  isActive
                    ? 'font-semibold text-primary'
                    : 'text-text-secondary hover:text-primary'
                }`
              }
            >
              <ShoppingCart className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline">Keranjang</span>
              {totalItems > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-white">
                  {totalItems}
                </span>
              )}
            </NavLink>

            {isAuthenticated && user ? (
              <div className="hidden items-center gap-2 md:flex">
                <Link
                  to={isAdmin ? '/admin' : '/orders'}
                  className="inline-flex h-[41px] items-center gap-2 rounded-[var(--radius-lg)] border border-primary bg-surface px-3.5 text-sm font-medium text-text-dark transition-colors hover:bg-surface-warm"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-hover text-xs font-semibold text-white">
                    {initial}
                  </span>
                  <span className="max-w-[90px] truncate">{firstName}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Keluar"
                  aria-label="Keluar"
                  className="inline-flex h-[41px] w-[41px] cursor-pointer items-center justify-center rounded-[var(--radius-lg)] border border-border text-text-secondary transition-colors hover:bg-surface-warm hover:text-primary"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link to="/login" className="hidden md:inline-block">
                <Button size="sm" className="h-[41px] rounded-[var(--radius-lg)] px-6">
                  Masuk
                </Button>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Buka menu navigasi"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-border text-text-primary md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-border bg-surface px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-1" aria-label="Menu seluler">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-[var(--radius-sm)] px-3 py-2.5 text-[15px] ${
                      isActive
                        ? 'bg-surface-warm font-semibold text-primary'
                        : 'text-text-secondary'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/search"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-[var(--radius-sm)] px-3 py-2.5 text-[15px] text-text-secondary"
              >
                Cari
              </NavLink>
              <div className="mt-2 border-t border-border pt-3">
                {isAuthenticated && user ? (
                  <div className="flex flex-col gap-2">
                    <Link
                      to={isAdmin ? '/admin' : '/orders'}
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-[var(--radius-sm)] bg-surface-warm px-3 py-2.5 text-sm font-semibold text-primary"
                    >
                      {isAdmin ? 'Admin Panel' : `Pesanan Saya (${firstName})`}
                    </Link>
                    <Button variant="outline" size="sm" fullWidth onClick={handleLogout}>
                      Keluar
                    </Button>
                  </div>
                ) : (
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button size="sm" fullWidth>
                      Masuk
                    </Button>
                  </Link>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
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
