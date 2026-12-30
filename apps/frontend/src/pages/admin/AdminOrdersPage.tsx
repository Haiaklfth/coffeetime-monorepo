import { Eye, Search } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { EmptyState } from '../../components/shared/EmptyState'
import { ErrorState } from '../../components/shared/ErrorState'
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from '../../components/shared/StatusBadge'
import { Button, Card, Input, LoadingSpinner, Modal } from '../../components/ui'
import { adminApi } from '../../features/admin/admin.api'
import { getApiErrorMessage } from '../../lib/apiClient'
import { formatDateID, formatRupiah } from '../../lib/formatters'
import type { Order, OrderStatus } from '../../types'

type FilterKey = 'ALL' | OrderStatus

const STATUS_TABS: Array<{ key: FilterKey; label: string }> = [
  { key: 'ALL', label: 'Semua' },
  { key: 'PENDING_PAYMENT', label: 'Menunggu Bayar' },
  { key: 'PAID', label: 'Sudah Dibayar' },
  { key: 'PROCESSING', label: 'Diproses' },
  { key: 'READY_TO_SHIP', label: 'Siap Dikirim' },
  { key: 'SHIPPING', label: 'Dikirim' },
  { key: 'COMPLETED', label: 'Selesai' },
  { key: 'CANCELLED', label: 'Dibatalkan' },
]

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [activeFilter, setActiveFilter] = useState<FilterKey>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Modal Detail Pesanan
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [proofUrl, setProofUrl] = useState<string | null>(null)
  const [proofLoading, setProofLoading] = useState(false)

  // Action states inside modal
  const [rejectionReason, setRejectionReason] = useState('')
  const [statusNotes, setStatusNotes] = useState('')
  const [courierName, setCourierName] = useState('')
  const [courierPhone, setCourierPhone] = useState('')
  const [shipNotes, setShipNotes] = useState('')
  const [actionBusy, setActionBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [actionSuccess, setActionSuccess] = useState<string | null>(null)

  // Confirmation modal for status change / ship
  const [confirmAction, setConfirmAction] = useState<
    | { type: 'STATUS'; status: 'PROCESSING' | 'READY_TO_SHIP' | 'CANCELLED'; label: string }
    | { type: 'SHIP' }
    | { type: 'VERIFY'; decision: 'APPROVE' | 'REJECT' }
    | null
  >(null)

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await adminApi.getAllOrders()
      setOrders(data)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat daftar pesanan.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadOrders()
  }, [loadOrders])

  // Revoke object URL when modal closes or proofUrl changes
  useEffect(() => {
    return () => {
      if (proofUrl) URL.revokeObjectURL(proofUrl)
    }
  }, [proofUrl])

  const openOrderDetail = async (order: Order) => {
    setSelectedOrder(order)
    setDetailLoading(true)
    setActionError(null)
    setActionSuccess(null)
    setRejectionReason('')
    setStatusNotes('')
    setCourierName('')
    setCourierPhone('')
    setShipNotes('')
    if (proofUrl) {
      URL.revokeObjectURL(proofUrl)
      setProofUrl(null)
    }

    try {
      const detail = await adminApi.getOrderDetail(order.id)
      setSelectedOrder(detail)

      if (detail.payment?.proofImageUrl) {
        setProofLoading(true)
        try {
          const blob = await adminApi.getPaymentProofBlob(detail.payment.id)
          const objectUrl = URL.createObjectURL(blob)
          setProofUrl(objectUrl)
        } catch {
          setProofUrl(null)
        } finally {
          setProofLoading(false)
        }
      }
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Gagal memuat detail pesanan.'))
    } finally {
      setDetailLoading(false)
    }
  }

  const closeOrderDetail = () => {
    setSelectedOrder(null)
    setConfirmAction(null)
    if (proofUrl) {
      URL.revokeObjectURL(proofUrl)
      setProofUrl(null)
    }
  }

  const refreshAfterAction = async (orderId: string, successMsg: string) => {
    setActionSuccess(successMsg)
    setConfirmAction(null)
    await loadOrders()
    const updated = await adminApi.getOrderDetail(orderId)
    setSelectedOrder(updated)
  }

  const executeConfirmedAction = async () => {
    if (!selectedOrder || !confirmAction) return
    setActionBusy(true)
    setActionError(null)
    setActionSuccess(null)
    try {
      if (confirmAction.type === 'VERIFY') {
        if (confirmAction.decision === 'REJECT' && !rejectionReason.trim()) {
          setActionError('Alasan penolakan wajib diisi.')
          setConfirmAction(null)
          return
        }
        await adminApi.verifyManualPayment(
          selectedOrder.id,
          confirmAction.decision,
          confirmAction.decision === 'REJECT' ? rejectionReason.trim() : undefined,
        )
        await refreshAfterAction(
          selectedOrder.id,
          confirmAction.decision === 'APPROVE'
            ? 'Pembayaran berhasil disetujui.'
            : 'Pembayaran berhasil ditolak.',
        )
      } else if (confirmAction.type === 'STATUS') {
        await adminApi.updateOrderStatus(
          selectedOrder.id,
          confirmAction.status,
          statusNotes.trim() || undefined,
        )
        await refreshAfterAction(
          selectedOrder.id,
          `Status pesanan diperbarui menjadi ${confirmAction.label}.`,
        )
      } else if (confirmAction.type === 'SHIP') {
        if (!courierName.trim()) {
          setActionError('Nama kurir wajib diisi.')
          setConfirmAction(null)
          return
        }
        await adminApi.shipOrder(selectedOrder.id, {
          courierName: courierName.trim(),
          courierPhone: courierPhone.trim() || undefined,
          notes: shipNotes.trim() || undefined,
        })
        await refreshAfterAction(
          selectedOrder.id,
          'Pesanan berhasil diserahkan ke kurir.',
        )
      }
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Gagal memperbarui pesanan.'))
      setConfirmAction(null)
    } finally {
      setActionBusy(false)
    }
  }

  const countByStatus = useMemo(() => {
    const map: Record<string, number> = { ALL: orders.length }
    for (const o of orders) {
      map[o.status] = (map[o.status] ?? 0) + 1
    }
    return map
  }, [orders])

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return orders.filter((order) => {
      if (activeFilter !== 'ALL' && order.status !== activeFilter) return false
      if (!q) return true
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        (order.user?.name ?? '').toLowerCase().includes(q)
      )
    })
  }, [orders, activeFilter, searchQuery])

  const canVerifyManual =
    selectedOrder?.status === 'PENDING_PAYMENT' &&
    selectedOrder.payment?.method === 'MANUAL_TRANSFER' &&
    selectedOrder.payment.status === 'WAITING_VERIFICATION'

  const canCancel = selectedOrder?.status === 'PENDING_PAYMENT'
  const canProcess = selectedOrder?.status === 'PAID'
  const canMarkReady = selectedOrder?.status === 'PROCESSING'
  const canShip = selectedOrder?.status === 'READY_TO_SHIP'

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold text-text-primary">Pesanan</h1>
        <p className="mt-1 text-[15px] text-text-secondary">
          Kelola, verifikasi pembayaran, dan pantau semua pesanan masuk.
        </p>
      </div>

      {/* Filter Tabs + Pencarian */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const count = countByStatus[tab.key] ?? 0
            const isActive = activeFilter === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveFilter(tab.key)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-pill)] border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'border-primary bg-primary text-white'
                    : 'border-border bg-surface text-text-secondary hover:bg-surface-warm hover:text-primary'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-surface-warm text-primary'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="relative w-full lg:w-[280px]">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-secondary" />
          <Input
            type="search"
            placeholder="Cari no. pesanan atau pelanggan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-11 pl-10 text-sm"
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Memuat semua pesanan..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadOrders} />
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          title="Tidak Ada Pesanan"
          description="Belum ada pesanan yang cocok dengan filter atau pencarian saat ini."
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-bg-alt text-xs font-semibold text-text-secondary">
                  <th className="px-5 py-3.5">No. Pesanan</th>
                  <th className="px-5 py-3.5">Pelanggan</th>
                  <th className="px-5 py-3.5">Tanggal</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Pembayaran</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-bg-alt/50">
                    <td className="px-5 py-4 font-semibold text-text-primary">
                      {order.orderNumber}
                    </td>
                    <td className="px-5 py-4 text-text-secondary">
                      {order.user?.name ?? '-'}
                    </td>
                    <td className="px-5 py-4 text-text-secondary">
                      {formatDateID(order.createdAt)}
                    </td>
                    <td className="px-5 py-4 font-medium text-text-primary">
                      {formatRupiah(order.totalAmount)}
                    </td>
                    <td className="px-5 py-4">
                      {order.payment ? (
                        <PaymentStatusBadge status={order.payment.status} />
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => void openOrderDetail(order)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Detail
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal Detail Pesanan — mengacu pada struktur Figma 192:2 */}
      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={closeOrderDetail}
        title={
          selectedOrder
            ? `Detail Pesanan ${selectedOrder.orderNumber}`
            : 'Detail Pesanan'
        }
        maxWidthClass="max-w-[600px]"
      >
        {selectedOrder && (
          <div className="flex max-h-[75vh] flex-col gap-4 overflow-y-auto pr-1 text-sm">
            {detailLoading && <LoadingSpinner label="Memuat detail..." />}

            {actionSuccess && (
              <div className="rounded-[10px] bg-success-bg px-3.5 py-2.5 text-xs font-medium text-success-text">
                {actionSuccess}
              </div>
            )}
            {actionError && (
              <div className="rounded-[10px] bg-danger-bg px-3.5 py-2.5 text-xs font-medium text-danger-text">
                {actionError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-text-secondary">
                {formatDateID(selectedOrder.createdAt)} ·{' '}
                {selectedOrder.payment?.method === 'MANUAL_TRANSFER'
                  ? 'Transfer Manual'
                  : 'Payment Gateway'}
              </p>
              <div className="flex flex-wrap gap-2">
                <OrderStatusBadge status={selectedOrder.status} />
                {selectedOrder.payment && (
                  <PaymentStatusBadge status={selectedOrder.payment.status} />
                )}
              </div>
            </div>

            {/* Ringkasan Pelanggan & Item */}
            <div className="rounded-[10px] bg-bg-alt p-4">
              <p className="mb-2 font-semibold text-primary-deep">
                Ringkasan Pesanan
              </p>
              <div className="mb-3 grid gap-1 text-xs">
                <p className="font-semibold text-text-primary">
                  {selectedOrder.recipientName ?? selectedOrder.user?.name ?? '-'}
                </p>
                <p className="text-text-secondary">
                  {selectedOrder.user?.email ?? '-'}
                  {selectedOrder.recipientPhone || selectedOrder.user?.phone
                    ? ` · ${selectedOrder.recipientPhone ?? selectedOrder.user?.phone}`
                    : ''}
                </p>
                <p className="text-text-secondary">
                  {selectedOrder.shippingAddress}
                </p>
                {selectedOrder.shippingCourier && (
                  <p className="font-medium text-primary-deep">
                    Kurir pilihan customer: {selectedOrder.shippingCourier}
                    {selectedOrder.shippingService
                      ? ` - ${selectedOrder.shippingService}`
                      : ''}{' '}
                    ({formatRupiah(selectedOrder.shippingCost ?? 0)})
                  </p>
                )}
                {selectedOrder.notes && (
                  <p className="text-text-muted">Catatan: {selectedOrder.notes}</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5 border-t border-border-subtle pt-3">
                {selectedOrder.items?.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="text-text-primary">
                      {item.product?.name ?? 'Produk'}
                      {item.weightGram ? ` (${item.weightGram}g)` : ''} × {item.quantity}
                    </span>
                    <span className="font-semibold text-text-primary">
                      {formatRupiah(item.subtotal)}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between border-t border-border-subtle pt-2 text-xs">
                  <span className="text-text-secondary">Ongkir</span>
                  <span className="font-semibold text-text-primary">
                    {formatRupiah(selectedOrder.shippingCost ?? 0)}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between border-t border-border-subtle pt-2">
                  <span className="font-semibold text-text-primary">Total</span>
                  <span className="text-base font-bold text-primary-deep">
                    {formatRupiah(selectedOrder.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Bukti Pembayaran (Manual Transfer) */}
            {selectedOrder.payment?.proofImageUrl && (
              <div className="flex flex-col gap-2">
                <p className="font-semibold text-primary-deep">
                  Bukti Pembayaran
                </p>
                {proofLoading ? (
                  <LoadingSpinner label="Memuat gambar bukti..." />
                ) : proofUrl ? (
                  <img
                    src={proofUrl}
                    alt="Bukti pembayaran"
                    className="max-h-60 w-full rounded-[10px] border border-border object-contain bg-bg-alt"
                  />
                ) : (
                  <p className="text-xs text-text-muted">
                    Gambar bukti pembayaran tidak dapat dimuat.
                  </p>
                )}
              </div>
            )}

            {/* Verifikasi Pembayaran Manual */}
            {canVerifyManual && (
              <div className="flex flex-col gap-3 rounded-[10px] border border-border p-4">
                <p className="font-semibold text-primary-deep">
                  Verifikasi Pembayaran Manual
                </p>
                <Input
                  placeholder="Alasan penolakan (wajib jika ditolak)"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="h-10 text-xs"
                />
                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={actionBusy}
                    onClick={() =>
                      setConfirmAction({ type: 'VERIFY', decision: 'REJECT' })
                    }
                  >
                    Tolak
                  </Button>
                  <Button
                    size="sm"
                    disabled={actionBusy}
                    onClick={() =>
                      setConfirmAction({ type: 'VERIFY', decision: 'APPROVE' })
                    }
                  >
                    Setujui Pembayaran
                  </Button>
                </div>
              </div>
            )}

            {/* Transisi Status Pesanan */}
            {(canProcess || canMarkReady || canCancel) && (
              <div className="flex flex-col gap-3 rounded-[10px] border border-border p-4">
                <p className="font-semibold text-primary-deep">
                  Ubah Status Pesanan
                </p>
                <Input
                  placeholder="Catatan status (opsional)"
                  value={statusNotes}
                  onChange={(e) => setStatusNotes(e.target.value)}
                  className="h-10 text-xs"
                />
                <div className="flex flex-wrap gap-2">
                  {canProcess && (
                    <Button
                      size="sm"
                      disabled={actionBusy}
                      onClick={() =>
                        setConfirmAction({
                          type: 'STATUS',
                          status: 'PROCESSING',
                          label: 'Diproses',
                        })
                      }
                    >
                      Tandai Diproses
                    </Button>
                  )}
                  {canMarkReady && (
                    <Button
                      size="sm"
                      disabled={actionBusy}
                      onClick={() =>
                        setConfirmAction({
                          type: 'STATUS',
                          status: 'READY_TO_SHIP',
                          label: 'Siap Dikirim',
                        })
                      }
                    >
                      Tandai Siap Dikirim
                    </Button>
                  )}
                  {canCancel && (
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={actionBusy}
                      onClick={() =>
                        setConfirmAction({
                          type: 'STATUS',
                          status: 'CANCELLED',
                          label: 'Dibatalkan',
                        })
                      }
                    >
                      Batalkan Pesanan
                    </Button>
                  )}
                </div>
              </div>
            )}

            {/* Input Pengiriman */}
            {canShip && (
              <div className="flex flex-col gap-3 rounded-[10px] border border-border p-4">
                <p className="font-semibold text-primary-deep">
                  Input Pengiriman
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    label="Nama Kurir *"
                    placeholder="Contoh: JNE - Regular"
                    value={courierName}
                    onChange={(e) => setCourierName(e.target.value)}
                    className="h-10 text-xs"
                  />
                  <Input
                    label="No. HP Kurir (opsional)"
                    placeholder="0812..."
                    value={courierPhone}
                    onChange={(e) => setCourierPhone(e.target.value)}
                    className="h-10 text-xs"
                  />
                </div>
                <Input
                  label="Catatan Pengiriman (opsional)"
                  placeholder="Catatan tambahan"
                  value={shipNotes}
                  onChange={(e) => setShipNotes(e.target.value)}
                  className="h-10 text-xs"
                />
                <Button
                  size="sm"
                  disabled={actionBusy || !courierName.trim()}
                  onClick={() => setConfirmAction({ type: 'SHIP' })}
                >
                  Kirim Pesanan
                </Button>
              </div>
            )}

            {/* Info Pengiriman Tersimpan */}
            {selectedOrder.shipment && (
              <div className="rounded-[10px] bg-bg-alt p-4 text-xs">
                <p className="mb-1 font-semibold text-primary-deep">
                  Data Pengiriman
                </p>
                <p>Kurir: {selectedOrder.shipment.courierName}</p>
                {selectedOrder.shipment.courierPhone && (
                  <p>No. HP: {selectedOrder.shipment.courierPhone}</p>
                )}
                {selectedOrder.shipment.notes && (
                  <p>Catatan: {selectedOrder.shipment.notes}</p>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Modal Konfirmasi Aksi */}
      <Modal
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        title="Konfirmasi Tindakan"
        maxWidthClass="max-w-[420px]"
      >
        <p className="text-sm text-text-secondary">
          {confirmAction?.type === 'STATUS' &&
            `Ubah status pesanan menjadi "${confirmAction.label}"?`}
          {confirmAction?.type === 'SHIP' &&
            `Serahkan pesanan ini ke kurir "${courierName}" dan ubah status menjadi Dikirim?`}
          {confirmAction?.type === 'VERIFY' &&
            (confirmAction.decision === 'APPROVE'
              ? 'Setujui pembayaran manual untuk pesanan ini?'
              : 'Tolak pembayaran manual dengan alasan yang telah diisi?')}
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setConfirmAction(null)}
            disabled={actionBusy}
          >
            Batal
          </Button>
          <Button
            size="sm"
            onClick={executeConfirmedAction}
            disabled={actionBusy}
          >
            {actionBusy ? 'Memproses...' : 'Ya, Lanjutkan'}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
