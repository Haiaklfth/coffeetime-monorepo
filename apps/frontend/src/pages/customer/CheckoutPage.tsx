import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Coffee,
  Copy,
  CreditCard,
  Landmark,
  Upload,
} from 'lucide-react'
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckoutStepper,
  type CheckoutStep,
} from '../../components/shared/CheckoutStepper'
import { EmptyState } from '../../components/shared/EmptyState'
import { Badge, Button, Card, Input } from '../../components/ui'
import { useAuth } from '../../features/auth/AuthContext'
import { useCart } from '../../features/cart/CartContext'
import { ordersApi } from '../../features/orders/orders.api'
import { getApiErrorMessage } from '../../lib/apiClient'
import {
  formatRupiah,
  ORDER_STATUS_LABEL,
  PAYMENT_STATUS_LABEL,
} from '../../lib/formatters'
import type {
  Order,
  PaymentMethod,
  ShippingOption,
  ShippingOptionCode,
} from '../../types'

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
const MAX_FILE_SIZE = 5 * 1024 * 1024

const DEFAULT_SHIPPING_OPTIONS: ShippingOption[] = [
  {
    code: 'JNE_EXPRESS',
    courier: 'JNE',
    service: 'Express',
    label: 'JNE - Express',
    estimatedDays: 'Estimasi 1-2 hari kerja',
    cost: 22000,
  },
  {
    code: 'JNE_REGULAR',
    courier: 'JNE',
    service: 'Regular',
    label: 'JNE - Regular',
    estimatedDays: 'Estimasi 2-4 hari kerja',
    cost: 12000,
  },
  {
    code: 'SICEPAT_REGULAR',
    courier: 'SiCepat',
    service: 'Regular',
    label: 'SiCepat - Regular',
    estimatedDays: 'Estimasi 2-3 hari kerja',
    cost: 11000,
  },
]

export function CheckoutPage() {
  const { user } = useAuth()
  const { items, subtotal, clearCart } = useCart()

  const [step, setStep] = useState<CheckoutStep>(1)
  const [stepError, setStepError] = useState<string | null>(null)

  // Step 1: Data & Alamat
  const [recipientName, setRecipientName] = useState(user?.name ?? '')
  const [recipientPhone, setRecipientPhone] = useState(user?.phone ?? '')
  const [recipientEmail, setRecipientEmail] = useState(user?.email ?? '')
  const [addressDetail, setAddressDetail] = useState('')
  const [province, setProvince] = useState('')
  const [city, setCity] = useState('')
  const [district, setDistrict] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [notes, setNotes] = useState('')

  // Step 2: Pengiriman
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>(
    DEFAULT_SHIPPING_OPTIONS,
  )
  const [selectedShippingCode, setSelectedShippingCode] =
    useState<ShippingOptionCode | null>('JNE_REGULAR')

  // Step 3: Pembayaran
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('MANUAL_TRANSFER')

  // Step 4: Submit Order
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Confirmation view after order created
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null)
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [proofError, setProofError] = useState<string | null>(null)
  const [uploadingProof, setUploadingProof] = useState(false)
  const [proofUploaded, setProofUploaded] = useState(false)
  const [gatewayConfirming, setGatewayConfirming] = useState(false)
  const [gatewayPaid, setGatewayPaid] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  useEffect(() => {
    ordersApi
      .getShippingOptions()
      .then((opts) => {
        if (Array.isArray(opts) && opts.length > 0) {
          setShippingOptions(opts)
        }
      })
      .catch(() => {
        // Fallback to DEFAULT_SHIPPING_OPTIONS mirroring backend constants
      })
  }, [])

  const selectedShipping =
    shippingOptions.find((o) => o.code === selectedShippingCode) ?? null
  const shippingCost = selectedShipping?.cost ?? 0
  const grandTotal = subtotal + shippingCost

  const composedAddress = [
    addressDetail.trim(),
    district.trim(),
    city.trim(),
    [province.trim(), postalCode.trim()].filter(Boolean).join(' '),
  ]
    .filter(Boolean)
    .join(', ')

  const handleStep1Next = (e: FormEvent) => {
    e.preventDefault()
    if (!recipientName.trim()) {
      setStepError('Nama lengkap penerima wajib diisi.')
      return
    }
    if (!recipientPhone.trim()) {
      setStepError('Nomor telepon wajib diisi.')
      return
    }
    if (!addressDetail.trim()) {
      setStepError('Alamat lengkap pengiriman wajib diisi.')
      return
    }
    setStepError(null)
    setStep(2)
  }

  const handleStep2Next = () => {
    if (!selectedShipping) {
      setStepError('Silakan pilih kurir pengiriman terlebih dahulu.')
      return
    }
    setStepError(null)
    setStep(3)
  }

  const handleStep3Next = () => {
    setStepError(null)
    setStep(4)
  }

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      window.setTimeout(() => setCopiedKey(null), 1500)
    } catch {
      // clipboard unavailable
    }
  }

  const handleCreateOrder = async () => {
    if (!selectedShipping) {
      setError('Pilihan kurir pengiriman tidak valid.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const order = await ordersApi.checkout({
        recipientName: recipientName.trim(),
        recipientPhone: recipientPhone.trim(),
        shippingAddress: composedAddress,
        shippingOptionCode: selectedShipping.code,
        notes: notes.trim() || undefined,
        paymentMethod,
        items: items.map((i) => ({
          productId: i.product.id,
          variantId: i.variant.id,
          quantity: i.quantity,
        })),
      })
      setCreatedOrder(order)
      clearCart()
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal membuat pesanan.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    setProofError(null)
    if (!file) {
      setProofFile(null)
      return
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      setProofError('Format file harus JPEG, PNG, atau WebP.')
      setProofFile(null)
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      setProofError('Ukuran file maksimal 5 MB.')
      setProofFile(null)
      return
    }
    setProofFile(file)
  }

  const handleUploadProof = async () => {
    if (!createdOrder || !proofFile) return
    setUploadingProof(true)
    setProofError(null)
    try {
      await ordersApi.uploadPaymentProof(createdOrder.id, proofFile)
      setProofUploaded(true)
    } catch (err) {
      setProofError(getApiErrorMessage(err, 'Gagal mengunggah bukti pembayaran.'))
    } finally {
      setUploadingProof(false)
    }
  }

  const handleConfirmGateway = async () => {
    if (!createdOrder) return
    setGatewayConfirming(true)
    setProofError(null)
    try {
      await ordersApi.confirmGatewayPayment(createdOrder.id)
      setGatewayPaid(true)
    } catch (err) {
      setProofError(
        getApiErrorMessage(err, 'Gagal mengonfirmasi pembayaran gateway.'),
      )
    } finally {
      setGatewayConfirming(false)
    }
  }

  // Konfirmasi Pesanan setelah pesanan berhasil dibuat di backend
  if (createdOrder) {
    const isManual = createdOrder.payment?.method === 'MANUAL_TRANSFER'
    const currentPaymentStatus = gatewayPaid
      ? 'VERIFIED'
      : proofUploaded
        ? 'WAITING_VERIFICATION'
        : (createdOrder.payment?.status ?? 'PENDING')
    const orderItemsSubtotal =
      createdOrder.items?.reduce((sum, item) => sum + item.subtotal, 0) ??
      Math.max(0, createdOrder.totalAmount - (createdOrder.shippingCost ?? 0))

    return (
      <div className="page-shell pb-14 pt-10 sm:py-14">
        <div className="mb-6">
          <p className="text-xs font-semibold text-text-muted">
            Checkout / Konfirmasi
          </p>
          <h1 className="mt-1 text-3xl font-bold text-text-primary">
            Konfirmasi Pesanan
          </h1>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-3">
          <Card className="flex flex-col gap-5 p-6 lg:col-span-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-deep text-white">
              <CheckCircle2 className="h-6 w-6" />
            </div>

            <div className="flex flex-col gap-1.5">
              <h2 className="text-2xl font-bold text-text-primary">
                Pesanan Berhasil Dibuat!
              </h2>
              <p className="font-mono text-sm font-semibold text-primary">
                Nomor Pesanan: {createdOrder.orderNumber}
              </p>
              <div className="mt-1 flex flex-wrap gap-2">
                <Badge variant={gatewayPaid ? 'success' : 'warning'}>
                  {ORDER_STATUS_LABEL[gatewayPaid ? 'PAID' : createdOrder.status]}
                </Badge>
                <Badge
                  variant={
                    currentPaymentStatus === 'VERIFIED'
                      ? 'success'
                      : currentPaymentStatus === 'REJECTED'
                        ? 'danger'
                        : 'warning'
                  }
                >
                  {PAYMENT_STATUS_LABEL[currentPaymentStatus]}
                </Badge>
              </div>
              <p className="mt-2 text-sm text-text-secondary">
                Terima kasih telah berbelanja di CoffeeTime. Pesanan akan
                diproses setelah pembayaran terverifikasi.
              </p>
            </div>

            {isManual ? (
              <div className="flex flex-col gap-4 border-t border-border pt-5">
                <h3 className="text-base font-bold text-text-primary">
                  Unggah Bukti Pembayaran Transfer
                </h3>

                <div className="flex flex-col gap-3 rounded-[12px] border border-border-subtle bg-bg-alt p-4 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs text-text-muted">Total pembayaran</p>
                      <p className="text-xl font-bold text-primary-deep">
                        <span className="font-mono">{formatRupiah(createdOrder.totalAmount)}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy('amount', String(createdOrder.totalAmount))
                      }
                      className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] border border-border-subtle bg-surface px-3 text-xs font-semibold text-primary-deep hover:bg-surface-warm"
                    >
                      {copiedKey === 'amount' ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      Salin
                    </button>
                  </div>
                  <p className="text-xs text-text-muted">
                    Informasi nomor rekening tujuan dapat dikonfirmasikan kepada
                    admin toko (belum tersedia melalui API backend).
                  </p>
                </div>

                {proofUploaded ? (
                  <div className="rounded-[10px] bg-success-bg px-4 py-3 text-sm font-medium text-success-text">
                    Bukti pembayaran berhasil diunggah dan sedang menunggu
                    verifikasi admin.
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <label className="flex cursor-pointer flex-col items-center gap-2 rounded-[12px] border border-dashed border-border-dashed bg-bg-alt px-4 py-6 text-center transition-colors hover:bg-surface-warm/60">
                      <div className="flex h-10 w-10 items-center justify-center rounded-[9px] bg-surface-warm-strong text-primary-deep">
                        <Upload className="h-5 w-5" />
                      </div>
                      <span className="text-sm font-semibold text-primary-deep">
                        {proofFile ? proofFile.name : 'Pilih foto bukti transfer'}
                      </span>
                      <span className="text-xs text-text-muted">
                        JPG, PNG, atau WebP (maks. 5 MB)
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>

                    {proofError && (
                      <p className="text-xs font-medium text-danger-text">
                        {proofError}
                      </p>
                    )}

                    <Button
                      onClick={handleUploadProof}
                      disabled={!proofFile || uploadingProof}
                      size="lg"
                    >
                      {uploadingProof ? 'Mengunggah...' : 'Kirim Bukti Pembayaran'}
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-4 border-t border-border pt-5">
                <h3 className="text-base font-bold text-text-primary">
                  Pembayaran Gateway (Sandbox)
                </h3>
                {createdOrder.payment?.gatewayRef && (
                  <p className="text-xs text-text-secondary">
                    Referensi:{' '}
                    <span className="font-mono">
                      {createdOrder.payment.gatewayRef}
                    </span>
                  </p>
                )}
                {gatewayPaid ? (
                  <div className="rounded-[10px] bg-success-bg px-4 py-3 text-sm font-medium text-success-text">
                    Pembayaran gateway berhasil dikonfirmasi! Status pesanan
                    sekarang Sudah Dibayar.
                  </div>
                ) : (
                  <>
                    {proofError && (
                      <p className="text-xs font-medium text-danger-text">
                        {proofError}
                      </p>
                    )}
                    <Button
                      onClick={handleConfirmGateway}
                      disabled={gatewayConfirming}
                      size="lg"
                    >
                      {gatewayConfirming
                        ? 'Memproses...'
                        : 'Konfirmasi Pembayaran Gateway'}
                    </Button>
                  </>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-3 border-t border-border pt-5">
              <Link to="/orders">
                <Button variant="outline">Lihat Pesanan Saya</Button>
              </Link>
              <Link to="/products">
                <Button variant="ghost">Kembali ke Katalog</Button>
              </Link>
            </div>
          </Card>

          <Card className="flex flex-col gap-4 p-6">
            <h2 className="text-lg font-bold text-text-primary">
              Ringkasan Pesanan
            </h2>
            <div className="flex flex-col gap-3">
              {createdOrder.items?.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-text-primary">
                      {item.product?.name ?? 'Produk'}
                      {item.weightGram ? ` (${item.weightGram}g)` : ''}
                    </p>
                    <p className="font-mono text-xs text-text-secondary">
                      {item.quantity} × {formatRupiah(item.unitPrice)}
                    </p>
                  </div>
                  <p className="font-mono text-sm font-semibold text-text-primary">
                    {formatRupiah(item.subtotal)}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 border-t border-border pt-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">Subtotal Produk</span>
                <span className="font-mono font-semibold text-text-primary">
                  {formatRupiah(orderItemsSubtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">
                  Ongkir
                  {createdOrder.shippingCourier
                    ? ` (${createdOrder.shippingCourier})`
                    : ''}
                </span>
                <span className="font-mono font-semibold text-text-primary">
                  {formatRupiah(createdOrder.shippingCost ?? 0)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-4">
              <span className="text-sm font-semibold text-text-primary">
                Total Pembayaran
              </span>
              <span className="font-mono text-lg font-bold text-primary-deep">
                {formatRupiah(createdOrder.totalAmount)}
              </span>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
        <div className="page-shell max-w-2xl py-16">
        <EmptyState
          title="Tidak Ada Item untuk Checkout"
          description="Tambahkan produk ke keranjang terlebih dahulu sebelum melakukan checkout."
          action={
            <Link to="/products">
              <Button>Lihat Katalog Produk</Button>
            </Link>
          }
        />
      </div>
    )
  }

  const pageTitles: Record<CheckoutStep, string> = {
    1: 'Checkout',
    2: 'Pilih Pengiriman',
    3: 'Metode Pembayaran',
    4: 'Ringkasan Pesanan',
  }

  return (
    <div className={`page-shell ${step === 4 ? 'pb-40' : 'pb-14'} pt-10 sm:py-12`}>
      <div className="mb-6 flex flex-col gap-5">
        <h1 className="text-[length:var(--text-h1)] font-bold text-text-primary">
          {pageTitles[step]}
        </h1>
        <CheckoutStepper
          currentStep={step}
          onStepClick={(target) => {
            setStepError(null)
            setStep(target)
          }}
        />
      </div>

      {stepError && (
        <div className="mb-5 rounded-[10px] bg-danger-bg px-4 py-3 text-sm font-medium text-danger-text">
          {stepError}
        </div>
      )}

      {/* STEP 1 — Data & Alamat */}
      {step === 1 && (
        <form onSubmit={handleStep1Next}>
          <Card className="flex flex-col gap-6 p-6 sm:p-8">
            <div className="flex flex-col gap-4">
              <h2 className="text-xl font-bold text-text-primary">
                Data Pelanggan
              </h2>
              <Input
                label="Nama Lengkap *"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Nama lengkap penerima"
                required
                className="bg-bg"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Nomor Telepon *"
                  type="tel"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  placeholder="+62 812 3456 7890"
                  required
                  className="bg-bg"
                />
                <Input
                  label="Email"
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="email@contoh.com"
                  className="bg-bg"
                />
              </div>
            </div>

            <div className="border-t border-border pt-6">
              <h2 className="mb-4 text-xl font-bold text-text-primary">
                Alamat Pengiriman
              </h2>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="addressDetail"
                    className="text-sm font-medium text-text-primary"
                  >
                    Alamat Lengkap *
                  </label>
                  <textarea
                    id="addressDetail"
                    required
                    rows={3}
                    value={addressDetail}
                    onChange={(e) => setAddressDetail(e.target.value)}
                    placeholder="Contoh: Jl. Margonda Raya No. 12, RT 03/RW 05"
                    className="w-full rounded-[var(--radius-md)] border border-border bg-bg p-3.5 text-[15px] text-text-primary placeholder:text-text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Provinsi"
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    placeholder="Contoh: Jawa Barat"
                    className="bg-bg"
                  />
                  <Input
                    label="Kota / Kabupaten"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Contoh: Kota Depok"
                    className="bg-bg"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Kecamatan"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="Contoh: Beji"
                    className="bg-bg"
                  />
                  <Input
                    label="Kode Pos"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="Contoh: 16424"
                    className="bg-bg"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="checkoutNotes"
                    className="text-sm font-medium text-text-primary"
                  >
                    Catatan Pesanan (opsional)
                  </label>
                  <textarea
                    id="checkoutNotes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Packing rapat dengan bubble wrap."
                    className="w-full rounded-[var(--radius-md)] border border-border bg-bg p-3.5 text-[15px] text-text-primary placeholder:text-text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                  />
                </div>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              fullWidth
              className="h-[54px] rounded-[12px]"
            >
              Lanjut ke Pengiriman
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Card>

          <div className="mt-5">
            <Link
              to="/cart"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Keranjang Belanja
            </Link>
          </div>
        </form>
      )}

      {/* STEP 2 — Pilihan Pengiriman (sesuai Figma 06 • Shipping) */}
      {step === 2 && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-3.5">
            {shippingOptions.map((option) => {
              const isSelected = selectedShippingCode === option.code
              return (
                <label
                  key={option.code}
                  className={`flex cursor-pointer items-center justify-between gap-4 rounded-[14px] border bg-surface px-5 py-5 transition-colors sm:px-6 ${
                    isSelected
                      ? 'border-2 border-primary shadow-sm'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <input
                      type="radio"
                      name="shippingOption"
                      value={option.code}
                      checked={isSelected}
                      onChange={() => setSelectedShippingCode(option.code)}
                      className="sr-only"
                    />
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                        isSelected ? 'border-primary' : 'border-border'
                      }`}
                    >
                      {isSelected && (
                        <span className="h-3 w-3 rounded-full bg-primary" />
                      )}
                    </span>
                    <div>
                      <p className="text-[15px] font-bold text-text-primary">
                        {option.label}
                      </p>
                      <p className="mt-0.5 text-sm text-text-secondary">
                        {option.estimatedDays}
                      </p>
                    </div>
                  </div>
                  <p
                    className={`shrink-0 text-[15px] font-bold ${
                      isSelected ? 'text-primary' : 'text-text-primary'
                    }`}
                  >
                    <span className="font-mono">{formatRupiah(option.cost)}</span>
                  </p>
                </label>
              )
            })}
          </div>

          <Button
            size="lg"
            fullWidth
            disabled={!selectedShipping}
            onClick={handleStep2Next}
            className="mt-2 h-[54px] rounded-[12px]"
          >
            Pilih Metode Pembayaran
            <ArrowRight className="h-4 w-4" />
          </Button>

          <div className="mt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Checkout
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 — Metode Pembayaran */}
      {step === 3 && (
        <div className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPaymentMethod('MANUAL_TRANSFER')}
              className={`flex cursor-pointer items-start gap-4 rounded-[14px] border bg-surface p-6 text-left transition-colors ${
                paymentMethod === 'MANUAL_TRANSFER'
                  ? 'border-2 border-primary shadow-sm'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <Landmark className="mt-0.5 h-6 w-6 shrink-0 text-primary" />
              <div>
                <p className="text-base font-bold text-text-primary">
                  Transfer Bank Manual
                </p>
                <p className="mt-1 text-sm text-text-secondary">
                  Transfer manual dan unggah bukti pembayaran untuk diverifikasi
                  admin.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('GATEWAY')}
              className={`flex cursor-pointer items-start gap-4 rounded-[14px] border bg-surface p-6 text-left transition-colors ${
                paymentMethod === 'GATEWAY'
                  ? 'border-2 border-primary shadow-sm'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <CreditCard className="mt-0.5 h-6 w-6 shrink-0 text-primary" />
              <div>
                <p className="text-base font-bold text-text-primary">
                  Payment Gateway (Sandbox)
                </p>
                <p className="mt-1 text-sm text-text-secondary">
                  Konfirmasi pelunasan otomatis melalui payment gateway sandbox.
                </p>
              </div>
            </button>
          </div>

          <Card className="flex flex-wrap items-center justify-between gap-2 bg-bg-alt px-6 py-4 text-sm">
            <span className="text-text-secondary">
              Total sementara (termasuk ongkir {selectedShipping?.courier})
            </span>
            <span className="text-lg font-bold text-primary">
              <span className="font-mono">{formatRupiah(grandTotal)}</span>
            </span>
          </Card>

          <Button
            size="lg"
            fullWidth
            onClick={handleStep3Next}
            className="h-[54px] rounded-[12px]"
          >
            Lanjut ke Ringkasan
            <ArrowRight className="h-4 w-4" />
          </Button>

          <div className="mt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Pilihan Pengiriman
            </button>
          </div>
        </div>
      )}

      {/* STEP 4 — Ringkasan Pesanan (sesuai Figma 07a • Checkout — Ringkasan) */}
      {step === 4 && (
        <div className="flex flex-col gap-6">
          <div className="grid items-start gap-6 lg:grid-cols-[1.25fr_1fr]">
            {/* Kolom Kiri: Data & Alamat, Pengiriman, Pembayaran */}
            <div className="flex flex-col gap-4">
              <Card className="p-6">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-text-primary">
                    Data & Alamat
                  </h2>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="cursor-pointer text-sm font-semibold text-primary hover:underline"
                  >
                    Ubah
                  </button>
                </div>
                <p className="text-sm font-semibold text-text-primary">
                  {recipientName}
                </p>
                <p className="mt-1 text-sm text-text-secondary">
                  {recipientPhone}
                  {recipientEmail ? ` · ${recipientEmail}` : ''}
                </p>
                <p className="mt-1 text-sm text-text-secondary">
                  {composedAddress}
                </p>
                {notes.trim() && (
                  <p className="mt-2 text-xs text-text-muted">
                    Catatan: {notes.trim()}
                  </p>
                )}
              </Card>

              <Card className="p-6">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-text-primary">
                    Pengiriman
                  </h2>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="cursor-pointer text-sm font-semibold text-primary hover:underline"
                  >
                    Ubah
                  </button>
                </div>
                {selectedShipping && (
                  <>
                    <p className="text-sm font-semibold text-text-primary">
                      {selectedShipping.label}
                    </p>
                    <p className="mt-1 text-sm text-text-secondary">
                      {selectedShipping.estimatedDays}
                    </p>
                    <p className="mt-1 text-sm font-medium text-text-primary">
                      Ongkir {formatRupiah(selectedShipping.cost)}
                    </p>
                  </>
                )}
              </Card>

              <Card className="p-6">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-text-primary">
                    Pembayaran
                  </h2>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="cursor-pointer text-sm font-semibold text-primary hover:underline"
                  >
                    Ubah
                  </button>
                </div>
                <p className="text-sm font-semibold text-text-primary">
                  {paymentMethod === 'MANUAL_TRANSFER'
                    ? 'Transfer Bank Manual'
                    : 'Payment Gateway (Sandbox)'}
                </p>
                <p className="mt-1 text-sm text-text-secondary">
                  {paymentMethod === 'MANUAL_TRANSFER'
                    ? 'Unggah bukti pembayaran setelah pesanan dibuat.'
                    : 'Konfirmasi pelunasan otomatis setelah pesanan dibuat.'}
                </p>
              </Card>
            </div>

            {/* Kolom Kanan: Pesanan Anda */}
            <Card className="flex flex-col gap-5 p-6">
              <h2 className="text-xl font-bold text-text-primary">
                Pesanan Anda
              </h2>

              <div className="flex flex-col gap-4">
                {items.map(({ key, product, variant, quantity }) => (
                  <div key={key} className="flex items-start gap-3.5">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-surface-warm">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Coffee className="h-6 w-6 text-primary/50" />
                      )}
                    </div>
                    <div className="flex-1 text-sm">
                      <p className="font-bold text-text-primary">
                        {product.name}
                      </p>
                      <p className="font-mono text-xs text-text-secondary">
                        {quantity} kemasan · {variant.weightGram}g ·{' '}
                        {formatRupiah(variant.price)}
                      </p>
                      <p className="mt-1 font-mono text-sm font-semibold text-primary">
                        {formatRupiah(variant.price * quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2.5 border-t border-border pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Subtotal</span>
                  <span className="font-mono font-semibold text-text-primary">
                    {formatRupiah(subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">
                    Ongkir ({selectedShipping?.courier ?? '-'})
                  </span>
                  <span className="font-mono font-semibold text-text-primary">
                    {formatRupiah(shippingCost)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="text-base font-bold text-text-primary">
                  Total
                </span>
                <span className="font-mono text-2xl font-bold text-primary">
                  {formatRupiah(grandTotal)}
                </span>
              </div>

              {error && (
                <div className="rounded-[10px] bg-danger-bg px-3.5 py-2.5 text-xs font-medium text-danger-text">
                  {error}
                </div>
              )}

              <Button
                size="lg"
                fullWidth
                disabled={submitting}
                onClick={handleCreateOrder}
                className="hidden h-[54px] rounded-[12px] md:inline-flex"
              >
                {submitting ? 'Membuat Pesanan...' : 'Buat Pesanan'}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </Button>
            </Card>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Metode Pembayaran
            </button>
          </div>
        </div>
      )}

      {step === 4 && <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-border bg-surface-elevated/95 px-4 py-3 shadow-[0_-5px_20px_rgb(45_33_26/0.08)] backdrop-blur md:hidden"><div className="mx-auto flex max-w-xl items-center gap-3"><div className="min-w-0 flex-1"><p className="text-xs text-text-secondary">Total pesanan</p><p className="truncate font-mono text-base font-semibold text-primary">{formatRupiah(grandTotal)}</p></div><Button size="md" disabled={submitting} onClick={handleCreateOrder} className="min-h-11 min-w-[154px] px-3">{submitting ? 'Memproses…' : 'Buat Pesanan'}</Button></div></div>}
    </div>
  )
}
