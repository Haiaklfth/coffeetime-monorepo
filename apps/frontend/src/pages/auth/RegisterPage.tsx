import { ArrowRight, Coffee } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, Input } from '../../components/ui'
import { useAuth } from '../../features/auth/AuthContext'
import { getApiErrorMessage } from '../../lib/apiClient'

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !password) {
      setError('Nama, email, dan password wajib diisi.')
      return
    }
    if (password.length < 6) {
      setError('Password minimal 6 karakter.')
      return
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok.')
      return
    }
    if (!agreed) {
      setError('Harap setujui Syarat & Ketentuan untuk melanjutkan.')
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
      })
      navigate('/', { replace: true })
    } catch (err) {
      setError(getApiErrorMessage(err, 'Registrasi gagal. Silakan coba lagi.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid w-full max-w-[1000px] overflow-hidden rounded-[18px] border border-border bg-surface md:grid-cols-[400px_1fr]">
      {/* Panel Kiri — Figma 15 • Registrasi */}
      <div className="relative hidden flex-col justify-end gap-2.5 bg-gradient-to-b from-primary-deep/85 to-text-primary p-10 text-white md:flex">
        <div className="mb-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/15">
          <Coffee className="h-6 w-6" />
        </div>
        <p className="text-[13px] font-semibold tracking-[0.12em] text-surface-warm uppercase">
          CoffeeTime
        </p>
        <h2 className="text-[32px] leading-tight font-bold">
          Mulai ritual kopimu.
        </h2>
        <p className="text-[15px] text-surface-warm/90">
          Buat akun untuk checkout lebih cepat dan pantau setiap pesanan.
        </p>
      </div>

      {/* Panel Kanan — Form */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col justify-center gap-4 p-6 sm:p-10 lg:px-[52px] lg:py-12"
      >
        <div className="flex flex-col gap-1.5">
          <p className="text-[13px] font-semibold tracking-[0.12em] text-primary uppercase">
            Daftar Pelanggan
          </p>
          <h1 className="text-3xl font-bold text-text-primary">Buat Akun Baru</h1>
          <p className="text-[15px] text-text-secondary">
            Gratis dan hanya butuh satu menit.
          </p>
        </div>

        {error && (
          <div className="rounded-[10px] bg-danger-bg px-4 py-3 text-sm font-medium text-danger-text">
            {error}
          </div>
        )}

        <Input
          label="Nama Lengkap"
          name="name"
          placeholder="Masukkan nama lengkap"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="bg-bg"
        />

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

        <Input
          label="Nomor Telepon (opsional)"
          name="phone"
          type="tel"
          placeholder="+62 xxx xxxx xxxx"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="bg-bg"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Min. 6 karakter"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="bg-bg"
          />
          <Input
            label="Konfirmasi Password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Ulangi password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="bg-bg"
          />
        </div>

        <label className="flex cursor-pointer items-start gap-3 pt-1 text-sm text-text-secondary">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-primary"
          />
          <span>
            Saya setuju dengan Syarat & Ketentuan dan Kebijakan Privasi
            CoffeeTime.
          </span>
        </label>

        <Button
          type="submit"
          size="lg"
          fullWidth
          disabled={submitting}
          className="mt-1 h-[54px] rounded-[10px]"
        >
          {submitting ? 'Membuat Akun...' : 'Buat Akun'}
          {!submitting && <ArrowRight className="h-4 w-4" />}
        </Button>

        <p className="text-center text-[15px] text-text-secondary">
          Sudah punya akun?{' '}
          <Link
            to="/login"
            className="font-semibold text-primary hover:underline"
          >
            Masuk
          </Link>
        </p>
      </form>
    </div>
  )
}
