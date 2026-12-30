import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { ErrorState } from '../../components/shared/ErrorState'
import { Button, Card, Input, LoadingSpinner } from '../../components/ui'
import { adminApi } from '../../features/admin/admin.api'
import { getApiErrorMessage } from '../../lib/apiClient'

interface ToggleRowProps {
  label: string
  checked: boolean
  disabled?: boolean
  onChange: (next: boolean) => void
}

function ToggleRow({ label, checked, disabled, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <span className="text-[15px] text-text-primary">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
          checked ? 'bg-primary' : 'bg-border'
        }`}
      >
        <span
          className={`h-5 w-5 rounded-full bg-surface shadow-sm transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  )
}

export function AdminSettingsPage() {
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  // Store profile & notifications state
  const [storeName, setStoreName] = useState('CoffeeTime')
  const [storeEmail, setStoreEmail] = useState('')
  const [storePhone, setStorePhone] = useState('')
  const [storeAddress, setStoreAddress] = useState('')
  const [notifyNewOrder, setNotifyNewOrder] = useState(true)
  const [notifyLowStock, setNotifyLowStock] = useState(true)
  const [notifyWeeklyReport, setNotifyWeeklyReport] = useState(false)
  const [savingStore, setSavingStore] = useState(false)
  const [storeMsg, setStoreMsg] = useState<string | null>(null)
  const [storeErr, setStoreErr] = useState<string | null>(null)

  // Admin password state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null)
  const [passwordErr, setPasswordErr] = useState<string | null>(null)

  const loadSettings = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const settings = await adminApi.getSettings()
      setStoreName(settings.storeName)
      setStoreEmail(settings.storeEmail ?? '')
      setStorePhone(settings.storePhone ?? '')
      setStoreAddress(settings.storeAddress ?? '')
      setNotifyNewOrder(settings.notifyNewOrder)
      setNotifyLowStock(settings.notifyLowStock)
      setNotifyWeeklyReport(settings.notifyWeeklyReport)
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Gagal memuat pengaturan toko.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadSettings()
  }, [loadSettings])

  const saveStoreProfile = async (e?: FormEvent) => {
    e?.preventDefault()
    if (!storeName.trim()) {
      setStoreErr('Nama toko wajib diisi.')
      return
    }
    setSavingStore(true)
    setStoreErr(null)
    setStoreMsg(null)
    try {
      const updated = await adminApi.updateSettings({
        storeName: storeName.trim(),
        storeEmail: storeEmail.trim() || null,
        storePhone: storePhone.trim() || null,
        storeAddress: storeAddress.trim() || null,
        notifyNewOrder,
        notifyLowStock,
        notifyWeeklyReport,
      })
      setStoreName(updated.storeName)
      setStoreEmail(updated.storeEmail ?? '')
      setStorePhone(updated.storePhone ?? '')
      setStoreAddress(updated.storeAddress ?? '')
      setNotifyNewOrder(updated.notifyNewOrder)
      setNotifyLowStock(updated.notifyLowStock)
      setNotifyWeeklyReport(updated.notifyWeeklyReport)
      setStoreMsg('Pengaturan toko berhasil disimpan.')
    } catch (err) {
      setStoreErr(getApiErrorMessage(err, 'Gagal menyimpan pengaturan toko.'))
    } finally {
      setSavingStore(false)
    }
  }

  const handleToggle = async (
    key: 'notifyNewOrder' | 'notifyLowStock' | 'notifyWeeklyReport',
    next: boolean,
  ) => {
    setStoreErr(null)
    setStoreMsg(null)

    const prev = {
      notifyNewOrder,
      notifyLowStock,
      notifyWeeklyReport,
    }

    if (key === 'notifyNewOrder') setNotifyNewOrder(next)
    if (key === 'notifyLowStock') setNotifyLowStock(next)
    if (key === 'notifyWeeklyReport') setNotifyWeeklyReport(next)

    try {
      await adminApi.updateSettings({ [key]: next })
      setStoreMsg('Preferensi notifikasi berhasil disimpan.')
    } catch (err) {
      setNotifyNewOrder(prev.notifyNewOrder)
      setNotifyLowStock(prev.notifyLowStock)
      setNotifyWeeklyReport(prev.notifyWeeklyReport)
      setStoreErr(getApiErrorMessage(err, 'Gagal memperbarui notifikasi.'))
    }
  }

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault()
    setPasswordErr(null)
    setPasswordMsg(null)

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordErr('Seluruh field password wajib diisi.')
      return
    }
    if (newPassword.length < 8) {
      setPasswordErr('Password baru minimal 8 karakter.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordErr('Konfirmasi password baru tidak cocok.')
      return
    }

    setSavingPassword(true)
    try {
      await adminApi.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordMsg('Password admin berhasil diperbarui.')
    } catch (err) {
      setPasswordErr(
        getApiErrorMessage(err, 'Gagal memperbarui password admin.'),
      )
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="flex flex-col gap-7">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Pengaturan</h1>
        <p className="mt-1 text-[15px] text-text-secondary">
          Atur profil toko dan keamanan akun admin.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Memuat pengaturan toko..." />
      ) : loadError ? (
        <ErrorState message={loadError} onRetry={loadSettings} />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1.45fr_1fr]">
          {/* Kolom Kiri: Profil Toko + Notifikasi (Figma 21 • Admin Pengaturan) */}
          <div className="flex flex-col gap-6">
            <Card className="rounded-[16px] p-6 sm:p-7">
              <h2 className="mb-5 text-xl font-bold text-text-primary">
                Profil Toko
              </h2>

              <form
                onSubmit={saveStoreProfile}
                className="flex flex-col gap-4"
              >
                {storeMsg && (
                  <div className="rounded-[10px] bg-success-bg px-4 py-2.5 text-sm font-medium text-success-text">
                    {storeMsg}
                  </div>
                )}
                {storeErr && (
                  <div className="rounded-[10px] bg-danger-bg px-4 py-2.5 text-sm font-medium text-danger-text">
                    {storeErr}
                  </div>
                )}

                <Input
                  label="Nama Toko"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="CoffeeTime"
                  required
                  className="bg-bg"
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Email Toko"
                    type="email"
                    value={storeEmail}
                    onChange={(e) => setStoreEmail(e.target.value)}
                    placeholder="halo@coffeetime.id"
                    className="bg-bg"
                  />
                  <Input
                    label="Nomor Telepon"
                    type="tel"
                    value={storePhone}
                    onChange={(e) => setStorePhone(e.target.value)}
                    placeholder="+62 21 5555 0123"
                    className="bg-bg"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="storeAddress"
                    className="text-sm font-medium text-text-primary"
                  >
                    Alamat
                  </label>
                  <textarea
                    id="storeAddress"
                    rows={3}
                    value={storeAddress}
                    onChange={(e) => setStoreAddress(e.target.value)}
                    placeholder="Masukkan alamat lengkap toko"
                    className="w-full rounded-[var(--radius-md)] border border-border bg-bg p-3.5 text-[15px] text-text-primary placeholder:text-text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                  />
                </div>

                <div className="pt-1">
                  <Button
                    type="submit"
                    size="md"
                    disabled={savingStore}
                    className="rounded-[10px]"
                  >
                    {savingStore ? 'Menyimpan...' : 'Simpan Profil Toko'}
                  </Button>
                </div>
              </form>
            </Card>

            <Card className="rounded-[16px] p-6 sm:p-7">
              <h2 className="mb-4 text-xl font-bold text-text-primary">
                Notifikasi
              </h2>
              <div className="flex flex-col gap-3">
                <ToggleRow
                  label="Email saat ada pesanan baru"
                  checked={notifyNewOrder}
                  onChange={(v) => void handleToggle('notifyNewOrder', v)}
                />
                <ToggleRow
                  label="Peringatan stok menipis"
                  checked={notifyLowStock}
                  onChange={(v) => void handleToggle('notifyLowStock', v)}
                />
                <ToggleRow
                  label="Ringkasan penjualan mingguan"
                  checked={notifyWeeklyReport}
                  onChange={(v) => void handleToggle('notifyWeeklyReport', v)}
                />
              </div>
              <p className="mt-4 text-xs text-text-muted">
                Preferensi disimpan ke database. Pengiriman email otomatis
                memerlukan konfigurasi layanan SMTP pada backend.
              </p>
            </Card>
          </div>

          {/* Kolom Kanan: Keamanan Akun */}
          <Card className="rounded-[16px] p-6 sm:p-7">
            <h2 className="mb-5 text-xl font-bold text-text-primary">
              Keamanan Akun
            </h2>

            <form
              onSubmit={handleChangePassword}
              className="flex flex-col gap-4"
            >
              {passwordMsg && (
                <div className="rounded-[10px] bg-success-bg px-4 py-2.5 text-sm font-medium text-success-text">
                  {passwordMsg}
                </div>
              )}
              {passwordErr && (
                <div className="rounded-[10px] bg-danger-bg px-4 py-2.5 text-sm font-medium text-danger-text">
                  {passwordErr}
                </div>
              )}

              <Input
                label="Password Lama"
                type="password"
                autoComplete="current-password"
                placeholder="Masukkan password lama"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="bg-bg"
              />

              <Input
                label="Password Baru"
                type="password"
                autoComplete="new-password"
                placeholder="Min. 8 karakter"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className="bg-bg"
              />

              <Input
                label="Konfirmasi Password"
                type="password"
                autoComplete="new-password"
                placeholder="Ulangi password baru"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="bg-bg"
              />

              <Button
                type="submit"
                size="lg"
                fullWidth
                disabled={savingPassword}
                className="mt-2 h-[52px] rounded-[10px]"
              >
                {savingPassword ? 'Menyimpan...' : 'Simpan Perubahan'}
              </Button>
            </form>
          </Card>
        </div>
      )}
    </div>
  )
}
