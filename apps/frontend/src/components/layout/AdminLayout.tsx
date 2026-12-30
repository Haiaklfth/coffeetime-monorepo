import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../features/auth/AuthContext'
import { Badge, Button } from '../ui'

const adminNavItems = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/orders', label: 'Pesanan' },
  { to: '/admin/products', label: 'Produk' },
  { to: '/admin/customers', label: 'Pelanggan' },
  { to: '/admin/settings', label: 'Pengaturan' },
]

export function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    setMobileMenuOpen(false)
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg text-text-primary">
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex h-[var(--spacing-navbar)] max-w-[var(--spacing-container)] items-center justify-between gap-4 px-4 sm:px-6 lg:px-[72px]">
          <div className="flex items-center gap-3">
            <Link to="/admin" className="flex items-center gap-2.5 text-primary">
              <span className="text-[28px] leading-none font-bold" aria-hidden="true">
                ◕
              </span>
              <span className="text-[22px] font-bold tracking-tight">CoffeeTime</span>
            </Link>
            <Badge variant="primary" className="tracking-wide">
              ADMIN
            </Badge>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <span className="hidden text-[15px] font-medium text-text-primary sm:inline">
              Halo, {user?.name?.split(' ')[0] ?? 'Admin'}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="hidden h-11 px-5 md:inline-flex"
            >
              Keluar
            </Button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Buka menu admin"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-border text-text-primary md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Admin Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-border bg-surface px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-1" aria-label="Menu admin seluler">
              {adminNavItems.map((item) => (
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
              <div className="mt-2 border-t border-border pt-3">
                <Button variant="outline" size="sm" fullWidth onClick={handleLogout}>
                  Keluar
                </Button>
              </div>
            </nav>
          </div>
        )}
      </header>

      <div className="mx-auto flex w-full max-w-[var(--spacing-container)] flex-1">
        <aside className="hidden w-[var(--spacing-sidebar)] shrink-0 border-r border-border bg-surface px-5 py-7 md:block">
          <nav className="flex flex-col gap-1.5" aria-label="Navigasi admin">
            {adminNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex h-12 items-center rounded-[var(--radius-md)] px-4 text-[15px] transition-colors ${
                    isActive
                      ? 'bg-surface-warm font-semibold text-primary'
                      : 'font-normal text-text-secondary hover:bg-surface-warm/60 hover:text-primary'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-12 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
