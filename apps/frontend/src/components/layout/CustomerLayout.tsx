import { Camera, Coffee, House, LogOut, Mail, MapPin, Menu, ShoppingCart, Sprout, UserRound, X } from 'lucide-react'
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
    <div className="flex min-h-screen flex-col bg-surface-canvas text-text-primary">
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="page-shell flex h-[var(--spacing-navbar)] items-center justify-between gap-4">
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
              <span key={totalItems} className="inline-flex h-5 min-w-5 animate-[badge-pop_180ms_var(--ease-standard)] items-center justify-center rounded-full bg-accent px-1.5 text-xs font-semibold text-white tabular-nums" aria-label={`${totalItems} item di keranjang`}>{totalItems}</span>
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
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--radius-lg)] border border-border text-text-secondary transition-colors hover:bg-surface-warm hover:text-primary"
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
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-border text-text-primary md:hidden"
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

      <main className="mobile-safe-space flex-1 md:pb-0">
        <Outlet />
      </main>

      <nav aria-label="Navigasi bawah" className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface-elevated/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-5px_20px_rgb(45_33_26/0.08)] backdrop-blur md:hidden">
        <div className="grid min-h-16 grid-cols-5 items-stretch px-1">
          {[{ to: '/', label: 'Beranda', icon: House, end: true }, { to: '/products', label: 'Produk', icon: Coffee }, { to: '/asal-kopi', label: 'Asal', icon: Sprout }, { to: '/cart', label: 'Keranjang', icon: ShoppingCart, cart: true }, { to: isAdmin ? '/admin' : isAuthenticated ? '/orders' : '/login', label: isAuthenticated && !isAdmin ? 'Pesanan' : 'Akun', icon: UserRound }].map(({ to, label, icon: Icon, end, cart }) => <NavLink key={label} to={to} end={end} className={({ isActive }) => `relative flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-xs font-medium transition-colors ${isActive ? 'text-accent' : 'text-text-secondary'}`}><span className="relative"><Icon className="h-5 w-5" />{cart && totalItems > 0 && <span key={totalItems} className="absolute -top-2 -right-3 inline-flex min-h-5 min-w-5 animate-[badge-pop_180ms_var(--ease-standard)] items-center justify-center rounded-full bg-accent px-1 text-xs font-bold text-white">{totalItems > 99 ? '99+' : totalItems}</span>}</span>{label}</NavLink>)}
        </div>
      </nav>

      <footer className="bg-primary text-bg">
        <div className="page-shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div><Link to="/" className="text-[22px] font-bold">CoffeeTime</Link><p className="mt-3 max-w-xs text-sm leading-relaxed opacity-85">Biji kopi mentah pilihan Nusantara, disortasi dan dikemas untuk perjalanan segar dari kebun ke rumah Anda.</p><p className="mt-5 text-xs opacity-75">© 2027 CoffeeTime</p></div>
          <div><h2 className="font-semibold">Jelajahi</h2><div className="mt-3 flex flex-col gap-2 text-sm opacity-85"><Link to="/products" className="hover:underline">Katalog biji kopi</Link><Link to="/asal-kopi" className="hover:underline">Asal kopi</Link><Link to="/tentang-kami" className="hover:underline">Tentang kami</Link></div></div>
          <div><h2 className="font-semibold">Hubungi kami</h2><div className="mt-3 flex flex-col gap-3 text-sm opacity-85"><span className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />Jl. Contoh Nusantara No. 10, Jakarta</span><a href="mailto:halo@coffeetime.example" className="flex items-center gap-2 hover:underline"><Mail className="h-4 w-4" />halo@coffeetime.example</a><span>+62 812-3456-7890</span></div></div>
          <div><h2 className="font-semibold">Ikuti perjalanan kami</h2><a href="https://instagram.com" target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm opacity-85 hover:underline"><Camera className="h-4 w-4" />Instagram</a></div>
        </div>
      </footer>
    </div>
  )
}
