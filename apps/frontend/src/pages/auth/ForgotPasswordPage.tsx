import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, Input } from '../../components/ui'
import { authApi } from '../../features/auth/auth.api'
import { getApiErrorMessage } from '../../lib/apiClient'

type Step = 'request' | 'reset' | 'done'

export function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>('request')
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleRequestToken = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim()) {
      setError('Email wajib diisi.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const data = await authApi.forgotPassword(email.trim())
      setToken(data.resetToken)
      setStep('reset')
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal meminta token reset password.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault()
    if (!token.trim() || newPassword.length < 6) {
      setError('Token wajib diisi dan password baru minimal 6 karakter.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await authApi.resetPassword({
        email: email.trim(),
        token: token.trim(),
        newPassword,
      })
      setStep('done')
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal mengubah password.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card className="w-full max-w-[540px] rounded-[24px] p-8 sm:px-11 sm:py-10">
      {step === 'request' && (
        <form onSubmit={handleRequestToken} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <p className="text-[13px] font-semibold tracking-[0.12em] text-primary uppercase">
              Lupa Password
            </p>
            <h1 className="text-[30px] font-bold text-text-dark">
              Reset Password
            </h1>
            <p className="text-[15px] text-text-secondary">
              Masukkan email akun kamu untuk membuat token reset password baru.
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
            placeholder="email@contoh.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="bg-bg"
          />

          <Button
            type="submit"
            size="lg"
            fullWidth
            disabled={submitting}
            className="h-[56px] rounded-[12px]"
          >
            {submitting ? 'Memproses...' : 'Buat Token Reset'}
            {!submitting && <ArrowRight className="h-4 w-4" />}
          </Button>

          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke halaman masuk
          </Link>
        </form>
      )}

      {step === 'reset' && (
        <form onSubmit={handleResetPassword} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <p className="text-[13px] font-semibold tracking-[0.12em] text-primary uppercase">
              Verifikasi Token
            </p>
            <h1 className="text-[28px] font-bold text-text-dark">
              Buat Password Baru
            </h1>
            <p className="text-sm text-text-secondary">
              Karena backend belum terhubung ke SMTP, token reset ditampilkan
              langsung di bawah ini (berlaku 15 menit).
            </p>
          </div>

          {error && (
            <div className="rounded-[10px] bg-danger-bg px-4 py-3 text-sm font-medium text-danger-text">
              {error}
            </div>
          )}

          <Input
            label="Token Reset"
            name="token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
            className="bg-bg font-mono text-xs"
          />

          <Input
            label="Password Baru"
            name="newPassword"
            type="password"
            placeholder="Minimal 6 karakter"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            className="bg-bg"
          />

          <Button
            type="submit"
            size="lg"
            fullWidth
            disabled={submitting}
            className="h-[56px] rounded-[12px]"
          >
            {submitting ? 'Menyimpan...' : 'Simpan Password Baru'}
          </Button>
        </form>
      )}

      {step === 'done' && (
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success-bg text-success-text">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-text-dark">
            Password Berhasil Diubah
          </h1>
          <p className="text-sm text-text-secondary">
            Silakan masuk kembali menggunakan password baru Anda.
          </p>
          <Link to="/login" className="mt-2 w-full">
            <Button size="lg" fullWidth>
              Masuk Sekarang
            </Button>
          </Link>
        </div>
      )}
    </Card>
  )
}
