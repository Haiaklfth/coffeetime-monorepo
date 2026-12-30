import { ArrowRight } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Badge, Button, Card, Input } from '../../components/ui'
import { useAuth } from '../../features/auth/AuthContext'
import { getApiErrorMessage } from '../../lib/apiClient'

export function AdminLoginPage() {
  const { isAuthenticated, isAdmin, login, logout } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (isAuthenticated && isAdmin) {
    return <Navigate to="/admin" replace />
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Email admin dan password wajib diisi.')
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      const user = await login(email.trim(), password)
      if (user.role !== 'ADMIN') {
        logout()
        setError('Akses ditolak: akun ini bukan akun Admin.')
        return
      }
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(getApiErrorMessage(err, 'Email atau password admin salah.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface-warm text-text-primary">
      {/* Topbar khusus Admin — Figma 16 • Login Admin */}
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-[var(--spacing-navbar)] max-w-[var(--spacing-container)] items-center justify-between px-4 sm:px-6 lg:px-[72px]">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5 text-primary">
              <span className="text-[28px] leading-none font-bold" aria-hidden="true">
                ◕
              </span>
              <span className="text-[22px] font-bold tracking-tight">CoffeeTime</span>
            </Link>
            <Badge variant="primary" className="tracking-wide">
              ADMIN
            </Badge>
          </div>

          <Link
            to="/"
            className="text-sm font-semibold text-primary transition-colors hover:underline"
          >
            ← Kembali ke toko
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-14">
        <Card className="w-full max-w-[480px] rounded-[18px] p-8 sm:p-11">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <p className="text-[13px] font-semibold tracking-[0.12em] text-primary uppercase">
                Admin Panel
              </p>
              <h1 className="text-[32px] leading-tight font-bold text-text-primary">
                Masuk Admin
              </h1>
              <p className="text-[15px] text-text-secondary">
                Khusus staf CoffeeTime. Kelola produk, pesanan, dan pengiriman.
              </p>
            </div>

            {error && (
              <div className="rounded-[10px] bg-danger-bg px-4 py-3 text-sm font-medium text-danger-text">
                {error}
              </div>
            )}

            <Input
              label="Email Admin"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="admin@coffeetime.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-bg"
            />

            <div className="flex flex-col gap-2">
              <label
                htmlFor="admin-password"
                className="text-sm font-medium text-text-primary"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Masukkan password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-[50px] w-full rounded-[var(--radius-md)] border border-border bg-bg px-4 pr-20 text-[15px] text-text-primary placeholder:text-text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer text-[13px] font-semibold text-primary"
                >
                  {showPassword ? 'Sembunyikan' : 'Lihat'}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              fullWidth
              disabled={submitting}
              className="h-[56px] rounded-[10px]"
            >
              {submitting ? 'Memproses...' : 'Masuk ke Dashboard'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </Button>

            <p className="text-[13px] text-text-secondary">
              Lupa password? Hubungi pemilik toko.
            </p>
          </form>
        </Card>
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
