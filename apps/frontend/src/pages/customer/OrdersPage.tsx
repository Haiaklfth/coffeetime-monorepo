import { ArrowRight, Package } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../../components/shared/EmptyState'
import { ErrorState } from '../../components/shared/ErrorState'
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from '../../components/shared/StatusBadge'
import { Button, Card } from '../../components/ui'
import { ordersApi } from '../../features/orders/orders.api'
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

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [activeFilter, setActiveFilter] = useState<FilterKey>('ALL')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await ordersApi.getMyOrders()
      setOrders(data)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat riwayat pesanan.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadOrders()
  }, [loadOrders])

  const filteredOrders = useMemo(() => {
    if (activeFilter === 'ALL') return orders
    return orders.filter((order) => order.status === activeFilter)
  }, [orders, activeFilter])

  const countByStatus = useMemo(() => {
    const map: Record<string, number> = { ALL: orders.length }
    for (const o of orders) {
      map[o.status] = (map[o.status] ?? 0) + 1
    }
    return map
  }, [orders])

  return (
    <div className="page-shell py-10 sm:py-14">
      <div className="mb-8 flex flex-col gap-1.5">
        <h1 className="text-[length:var(--text-h1)] font-bold text-text-primary">
          Riwayat Pesanan
        </h1>
        <p className="text-text-secondary">
          Pantau status pembayaran, proses, dan pengiriman pesanan kopi Anda.
        </p>
      </div>

      {/* Filter status */}
      <div className="mb-6 flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const count = countByStatus[tab.key] ?? 0
          const isActive = activeFilter === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveFilter(tab.key)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius-pill)] border px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'border-primary bg-primary text-white'
                  : 'border-border bg-surface text-text-secondary hover:bg-surface-warm hover:text-primary'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-xs font-semibold ${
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

      {loading ? (
        <div className="space-y-4" aria-label="Memuat riwayat pesanan" aria-busy="true">{[0, 1, 2].map((row) => <div key={row} className="rounded-xl border border-border-subtle bg-surface-elevated p-5"><div className="flex flex-wrap items-center justify-between gap-4"><div className="space-y-2"><div className="skeleton h-4 w-32 rounded" /><div className="skeleton h-5 w-48 rounded" /></div><div className="skeleton h-8 w-24 rounded-full" /></div><div className="mt-5 grid grid-cols-3 gap-3 border-t border-border-subtle pt-4"><div className="skeleton h-4 w-20 rounded" /><div className="skeleton h-4 w-24 rounded" /><div className="skeleton h-4 w-28 rounded" /></div></div>)}</div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadOrders} />
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-7 w-7" />}
          title={
            activeFilter === 'ALL'
              ? 'Belum Ada Pesanan'
              : 'Tidak Ada Pesanan pada Status Ini'
          }
          description={
            activeFilter === 'ALL'
              ? 'Anda belum pernah membuat pesanan. Yuk mulai pilih biji kopi Nusantara favorit Anda.'
              : 'Coba pilih filter status lain untuk melihat pesanan Anda.'
          }
          action={
            activeFilter === 'ALL' ? (
              <Link to="/products">
                <Button>
                  Belanja Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <Button variant="outline" onClick={() => setActiveFilter('ALL')}>
                Tampilkan Semua
              </Button>
            )
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          {filteredOrders.map((order) => {
            const firstItem = order.items?.[0]
            const extraCount = Math.max(0, (order.items?.length ?? 0) - 1)

            return (
              <Card
                key={order.id}
                className="flex flex-col gap-4 p-5 transition-shadow hover:shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-bold text-text-primary">
                      {order.orderNumber}
                    </p>
                    <p className="font-mono text-xs text-text-secondary">
                      {formatDateID(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <OrderStatusBadge status={order.status} />
                    {order.payment && (
                      <PaymentStatusBadge status={order.payment.status} />
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-col gap-1 text-sm">
                    <p className="font-medium text-text-primary">
                      {firstItem
                        ? `${firstItem.product?.name ?? 'Produk'}${firstItem.weightGram ? ` (${firstItem.weightGram}g)` : ''} × ${firstItem.quantity}`
                        : 'Pesanan'}
                      {extraCount > 0 ? ` (+${extraCount} item lainnya)` : ''}
                    </p>
                    <p className="text-xs text-text-secondary">
                      Total pembayaran:{' '}
                      <span className="font-mono text-sm font-bold text-primary">
                        {formatRupiah(order.totalAmount)}
                      </span>
                    </p>
                  </div>

                  <Link to={`/orders/${order.id}`} className="sm:shrink-0">
                    <Button variant="outline" size="sm" fullWidth>
                      Lihat Detail & Lacak
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
