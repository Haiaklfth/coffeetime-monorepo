import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Coffee,
  Truck,
  Upload,
} from 'lucide-react'
import { useCallback, useEffect, useState, type ChangeEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorState } from '../../components/shared/ErrorState'
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from '../../components/shared/StatusBadge'
import { Button, Card, LoadingSpinner, Modal } from '../../components/ui'
import { ordersApi } from '../../features/orders/orders.api'
import { getApiErrorMessage } from '../../lib/apiClient'
import {
  formatDateID,
  formatRupiah,
  ORDER_STATUS_LABEL,
} from '../../lib/formatters'
import type { Order } from '../../types'

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
const MAX_FILE_SIZE = 5 * 1024 * 1024

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()

  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [confirmModalOpen, setConfirmModalOpen] = useState(false)
  const [completing, setCompleting] = useState(false)
  const [actionMessage, setActionMessage] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const [proofFile, setProofFile] = useState<File | null>(null)
  const [uploadingProof, setUploadingProof] = useState(false)
  const [confirmingGateway, setConfirmingGateway] = useState(false)

  const loadOrder = useCallback(async () => {
    if (!id) {
      setError('ID pesanan tidak valid.')
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const data = await ordersApi.getById(id)
      setOrder(data)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat detail pesanan.'))
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    void loadOrder()
  }, [loadOrder])

  const handleConfirmDelivery = async () => {
    if (!order) return
    setCompleting(true)
    setActionError(null)
    setActionMessage(null)
    try {
      await ordersApi.completeOrder(order.id)
      setConfirmModalOpen(false)
      setActionMessage('Terima kasih! Pesanan berhasil ditandai selesai diterima.')
      await loadOrder()
    } catch (err) {
      setActionError(
        getApiErrorMessage(err, 'Gagal mengonfirmasi pesanan diterima.'),
      )
    } finally {
      setCompleting(false)
    }
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    setActionError(null)
    if (!file) {
      setProofFile(null)
      return
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      setActionError('Format file harus JPEG, PNG, atau WebP.')
      setProofFile(null)
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      setActionError('Ukuran file maksimal 5 MB.')
      setProofFile(null)
      return
    }
    setProofFile(file)
  }

  const handleUploadProof = async () => {
    if (!order || !proofFile) return
    setUploadingProof(true)
    setActionError(null)
    setActionMessage(null)
    try {
      await ordersApi.uploadPaymentProof(order.id, proofFile)
      setProofFile(null)
      setActionMessage('Bukti pembayaran berhasil diunggah dan menunggu verifikasi admin.')
      await loadOrder()
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Gagal mengunggah bukti pembayaran.'))
    } finally {
      setUploadingProof(false)
    }
  }

  const handleConfirmGateway = async () => {
    if (!order) return
    setConfirmingGateway(true)
    setActionError(null)
    setActionMessage(null)
    try {
      await ordersApi.confirmGatewayPayment(order.id)
      setActionMessage('Pembayaran gateway berhasil dikonfirmasi.')
      await loadOrder()
    } catch (err) {
      setActionError(
        getApiErrorMessage(err, 'Gagal mengonfirmasi pembayaran gateway.'),
      )
    } finally {
      setConfirmingGateway(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-[var(--spacing-container)] px-4 py-16 lg:px-[72px]">
        <LoadingSpinner label="Memuat detail pesanan..." />
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <ErrorState
          message={error ?? 'Pesanan tidak ditemukan.'}
          onRetry={loadOrder}
        />
        <div className="mt-6 text-center">
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Riwayat Pesanan
          </Link>
        </div>
      </div>
    )
  }

  const canUploadProof =
    order.status === 'PENDING_PAYMENT' &&
    order.payment?.method === 'MANUAL_TRANSFER' &&
    (order.payment.status === 'PENDING' || order.payment.status === 'REJECTED')

  const canConfirmGateway =
    order.status === 'PENDING_PAYMENT' &&
    order.payment?.method === 'GATEWAY' &&
    order.payment.status === 'PENDING'

  const canCompleteOrder = order.status === 'SHIPPING'

  return (
    <div className="mx-auto max-w-[var(--spacing-container)] px-4 py-10 sm:px-6 lg:px-[72px] lg:py-14">
      <Link
        to="/orders"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Riwayat Pesanan
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary sm:text-3xl">
            Pesanan {order.orderNumber}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Dibuat pada {formatDateID(order.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={order.status} />
          {order.payment && <PaymentStatusBadge status={order.payment.status} />}
        </div>
      </div>

      {actionMessage && (
        <div className="mb-6 rounded-[10px] bg-success-bg px-4 py-3 text-sm font-medium text-success-text">
          {actionMessage}
        </div>
      )}

      {actionError && (
        <div className="mb-6 rounded-[10px] bg-danger-bg px-4 py-3 text-sm font-medium text-danger-text">
          {actionError}
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-3">
        {/* Kolom Kiri */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          {/* Daftar Produk */}
          <Card className="flex flex-col gap-4 p-6">
            <h2 className="text-lg font-bold text-text-primary">Produk Dipesan</h2>
            <div className="divide-y divide-border">
              {order.items?.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-surface-warm">
                    {item.product?.imageUrl ? (
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Coffee className="h-6 w-6 text-primary/50" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-text-primary">
                      {item.product?.name ?? 'Produk'}
                      {item.weightGram ? ` (${item.weightGram}g)` : ''}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {item.quantity} × {formatRupiah(item.unitPrice)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-text-primary">
                    {formatRupiah(item.subtotal)}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">Subtotal Produk</span>
                <span className="font-semibold text-text-primary">
                  {formatRupiah(
                    order.items?.reduce((sum, i) => sum + i.subtotal, 0) ??
                      Math.max(0, order.totalAmount - (order.shippingCost ?? 0)),
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">
                  Ongkir
                  {order.shippingCourier
                    ? ` (${order.shippingCourier}${order.shippingService ? ` - ${order.shippingService}` : ''})`
                    : ''}
                </span>
                <span className="font-semibold text-text-primary">
                  {formatRupiah(order.shippingCost ?? 0)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-4">
              <span className="text-sm font-semibold text-text-primary">
                Total Pembayaran
              </span>
              <span className="text-xl font-bold text-primary">
                {formatRupiah(order.totalAmount)}
              </span>
            </div>
          </Card>

          {/* Pelacakan / Riwayat Status */}
          <Card className="flex flex-col gap-4 p-6">
            <h2 className="text-lg font-bold text-text-primary">
              Pelacakan & Riwayat Status
            </h2>

            {order.statusHistories && order.statusHistories.length > 0 ? (
              <ol className="relative ml-2 flex flex-col gap-5 border-l-2 border-border pl-6">
                {order.statusHistories.map((history, idx) => {
                  const isLatest = idx === order.statusHistories!.length - 1
                  return (
                    <li key={history.id} className="relative">
                      <span
                        className={`absolute top-0.5 -left-[33px] flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                          isLatest
                            ? 'border-primary bg-primary'
                            : 'border-border bg-surface'
                        }`}
                      />
                      <div className="flex flex-col gap-0.5">
                        <p
                          className={`text-sm font-semibold ${
                            isLatest ? 'text-primary' : 'text-text-primary'
                          }`}
                        >
                          {ORDER_STATUS_LABEL[history.status]}
                        </p>
                        {history.notes && (
                          <p className="text-sm text-text-secondary">
                            {history.notes}
                          </p>
                        )}
                        <p className="inline-flex items-center gap-1 text-xs text-text-muted">
                          <Clock className="h-3 w-3" />
                          {formatDateID(history.createdAt)}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ol>
            ) : (
              <p className="text-sm text-text-secondary">
                Riwayat status belum tersedia.
              </p>
            )}
          </Card>

          {/* Informasi Pengiriman */}
          <Card className="flex flex-col gap-4 p-6">
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold text-text-primary">
                Informasi Pengiriman
              </h2>
            </div>

            <div className="grid gap-3 text-sm">
              {(order.recipientName || order.recipientPhone) && (
                <div>
                  <p className="text-xs font-medium text-text-muted">
                    Penerima
                  </p>
                  <p className="mt-0.5 text-text-primary">
                    {order.recipientName ?? '-'}
                    {order.recipientPhone ? ` · ${order.recipientPhone}` : ''}
                  </p>
                </div>
              )}
              {order.shippingCourier && (
                <div>
                  <p className="text-xs font-medium text-text-muted">
                    Layanan Kurir Dipilih
                  </p>
                  <p className="mt-0.5 font-semibold text-text-primary">
                    {order.shippingCourier}
                    {order.shippingService ? ` - ${order.shippingService}` : ''}
                    {` (${formatRupiah(order.shippingCost ?? 0)})`}
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs font-medium text-text-muted">
                  Alamat Pengiriman
                </p>
                <p className="mt-0.5 text-text-primary">
                  {order.shippingAddress}
                </p>
              </div>
              {order.notes && (
                <div>
                  <p className="text-xs font-medium text-text-muted">Catatan</p>
                  <p className="mt-0.5 text-text-secondary">{order.notes}</p>
                </div>
              )}

              {order.shipment ? (
                <div className="mt-1 grid gap-3 rounded-[10px] bg-bg-alt p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium text-text-muted">Kurir</p>
                    <p className="mt-0.5 font-semibold text-text-primary">
                      {order.shipment.courierName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-text-muted">
                      No. Telepon Kurir
                    </p>
                    <p className="mt-0.5 text-text-primary">
                      {order.shipment.courierPhone || 'Belum tersedia'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-text-muted">
                      Tanggal Dikirim
                    </p>
                    <p className="mt-0.5 text-text-primary">
                      {formatDateID(order.shipment.shippedAt)}
                    </p>
                  </div>
                  {order.shipment.deliveredAt && (
                    <div>
                      <p className="text-xs font-medium text-text-muted">
                        Tanggal Diterima
                      </p>
                      <p className="mt-0.5 text-text-primary">
                        {formatDateID(order.shipment.deliveredAt)}
                      </p>
                    </div>
                  )}
                  {order.shipment.notes && (
                    <div className="sm:col-span-2">
                      <p className="text-xs font-medium text-text-muted">
                        Catatan Pengiriman
                      </p>
                      <p className="mt-0.5 text-text-secondary">
                        {order.shipment.notes}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="rounded-[10px] bg-bg-alt px-4 py-3 text-xs text-text-secondary">
                  Informasi kurir pengiriman belum tersedia. Data kurir akan
                  ditampilkan setelah pesanan diserahkan oleh admin.
                </p>
              )}

              <p className="text-xs text-text-muted">
                Catatan: Field nomor resi terpisah dan estimasi tiba belum
                tersedia pada schema database backend.
              </p>
            </div>
          </Card>
        </div>

        {/* Kolom Kanan: Pembayaran & Aksi */}
        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-4 p-6">
            <h2 className="text-lg font-bold text-text-primary">Pembayaran</h2>
            {order.payment ? (
              <div className="flex flex-col gap-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Metode</span>
                  <span className="font-semibold text-text-primary">
                    {order.payment.method === 'MANUAL_TRANSFER'
                      ? 'Transfer Manual'
                      : 'Payment Gateway'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Status</span>
                  <PaymentStatusBadge status={order.payment.status} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Nominal</span>
                  <span className="font-bold text-primary">
                    {formatRupiah(order.payment.amount)}
                  </span>
                </div>
                {order.payment.rejectionReason && (
                  <div className="rounded-[10px] bg-danger-bg px-3.5 py-2.5 text-xs text-danger-text">
                    <span className="font-semibold">Alasan penolakan: </span>
                    {order.payment.rejectionReason}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-text-secondary">
                Data pembayaran belum tersedia.
              </p>
            )}

            {canUploadProof && (
              <div className="flex flex-col gap-3 border-t border-border pt-4">
                <label className="flex cursor-pointer flex-col items-center gap-2 rounded-[10px] border border-dashed border-border-dashed bg-bg-alt px-3 py-5 text-center hover:bg-surface-warm/60">
                  <Upload className="h-5 w-5 text-primary" />
                  <span className="text-xs font-semibold text-primary">
                    {proofFile ? proofFile.name : 'Unggah Bukti Transfer'}
                  </span>
                  <span className="text-[11px] text-text-muted">
                    JPG/PNG/WebP, maks. 5 MB
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
                <Button
                  size="sm"
                  fullWidth
                  disabled={!proofFile || uploadingProof}
                  onClick={handleUploadProof}
                >
                  {uploadingProof ? 'Mengunggah...' : 'Kirim Bukti Pembayaran'}
                </Button>
              </div>
            )}

            {canConfirmGateway && (
              <div className="border-t border-border pt-4">
                <Button
                  size="sm"
                  fullWidth
                  disabled={confirmingGateway}
                  onClick={handleConfirmGateway}
                >
                  {confirmingGateway
                    ? 'Memproses...'
                    : 'Konfirmasi Pembayaran Gateway'}
                </Button>
              </div>
            )}
          </Card>

          {canCompleteOrder && (
            <Card className="flex flex-col gap-3 border-primary/30 bg-surface-warm/50 p-6">
              <div className="flex items-center gap-2 text-primary">
                <CheckCircle2 className="h-5 w-5" />
                <h2 className="text-base font-bold">Konfirmasi Penerimaan</h2>
              </div>
              <p className="text-xs text-text-secondary">
                Sudah menerima pesanan kopi ini? Klik tombol di bawah untuk
                menyelesaikan pesanan.
              </p>
              <Button
                fullWidth
                onClick={() => setConfirmModalOpen(true)}
                className="rounded-[10px]"
              >
                Pesanan Diterima
              </Button>
            </Card>
          )}
        </div>
      </div>

      <Modal
        isOpen={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        title="Konfirmasi Pesanan Diterima"
      >
        <p className="text-sm leading-relaxed text-text-secondary">
          Pastikan pesanan <strong>{order.orderNumber}</strong> sudah diterima
          dalam kondisi baik. Status pesanan akan diubah menjadi{' '}
          <strong>Selesai</strong> dan tindakan ini tidak dapat dibatalkan.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setConfirmModalOpen(false)}
            disabled={completing}
          >
            Batal
          </Button>
          <Button
            size="sm"
            onClick={handleConfirmDelivery}
            disabled={completing}
          >
            {completing ? 'Memproses...' : 'Ya, Pesanan Diterima'}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
