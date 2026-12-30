import { ArrowRight, Coffee } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button, Input } from '../../components/ui'
import { useAuth } from '../../features/auth/AuthContext'
import { getApiErrorMessage } from '../../lib/apiClient'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectFrom = (location.state as { from?: string } | null)?.from

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Email dan password wajib diisi.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const user = await login(email.trim(), password)
      if (user.role === 'ADMIN') {
        navigate('/admin', { replace: true })
      } else {
        navigate(redirectFrom || '/', { replace: true })
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Email atau password salah.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid w-full max-w-[1000px] overflow-hidden rounded-[18px] border border-border bg-surface md:grid-cols-[420px_1fr]">
      {/* Panel Kiri — Figma 14 • Login Pelanggan */}
      <div className="relative hidden flex-col justify-end gap-2.5 bg-gradient-to-b from-primary/80 to-text-primary p-10 text-white md:flex">
        <div className="mb-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/15">
          <Coffee className="h-6 w-6" />
        </div>
        <p className="text-[13px] font-semibold tracking-[0.12em] text-surface-warm uppercase">
          CoffeeTime
        </p>
        <h2 className="text-[32px] leading-tight font-bold">
          Selamat datang kembali.
        </h2>
        <p className="text-[15px] text-surface-warm/90">
          Masuk untuk melacak pesanan dan menikmati biji kopi favoritmu.
        </p>
      </div>

      {/* Panel Kanan — Form */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col justify-center gap-5 p-6 sm:p-10 lg:p-[52px]"
      >
        <div className="flex flex-col gap-2">
          <p className="text-[13px] font-semibold tracking-[0.12em] text-primary uppercase">
            Masuk Pelanggan
          </p>
          <h1 className="text-3xl font-bold text-text-primary">Masuk ke Akun</h1>
          <p className="text-[15px] text-text-secondary">
            Gunakan email dan password yang kamu daftarkan.
          </p>
        </div>

        {error && (
          <div className="rounded-[10px] bg-danger-bg px-4 py-3 text-sm font-medium text-danger-text">
            {error}
          </div>
        )}

        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="email@contoh.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="bg-bg"
        />

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-sm font-medium text-text-primary"
            >
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-[13px] font-semibold text-primary hover:underline"
            >
              Lupa password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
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
          className="h-[54px] rounded-[10px]"
        >
          {submitting ? 'Memproses...' : 'Masuk'}
          {!submitting && <ArrowRight className="h-4 w-4" />}
        </Button>

        <p className="text-center text-xs text-text-secondary">
          Login dengan Google belum tersedia karena endpoint OAuth belum
          diimplementasikan di backend.
        </p>

        <p className="text-center text-[15px] text-text-secondary">
          Belum punya akun?{' '}
          <Link
            to="/register"
            className="font-semibold text-primary hover:underline"
          >
            Daftar sekarang
          </Link>
        </p>
      </form>
    </div>
  )
}
