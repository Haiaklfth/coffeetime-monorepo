import { ArrowRight, Plus } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorState } from '../../components/shared/ErrorState'
import { OrderStatusBadge } from '../../components/shared/StatusBadge'
import { Button, Card, LoadingSpinner } from '../../components/ui'
import { adminApi } from '../../features/admin/admin.api'
import { getApiErrorMessage } from '../../lib/apiClient'
import { formatDateID, formatRupiah, ORDER_STATUS_LABEL } from '../../lib/formatters'
import type { Order, OrderStatus, Product } from '../../types'

const SUMMARY_STATUSES: OrderStatus[] = [
  'PENDING_PAYMENT',
  'PAID',
  'PROCESSING',
  'READY_TO_SHIP',
  'SHIPPING',
  'COMPLETED',
  'CANCELLED',
]

export function AdminDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [ordersData, productsData] = await Promise.all([
        adminApi.getAllOrders(),
        adminApi.getAllProducts(),
      ])
      setOrders(ordersData)
      setProducts(productsData)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat ringkasan dashboard.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const stats = useMemo(() => {
    const activeProducts = products.filter((p) => p.isActive).length
    const verifiedRevenue = orders
      .filter((o) => o.status !== 'CANCELLED' && o.status !== 'PENDING_PAYMENT')
      .reduce((sum, o) => sum + o.totalAmount, 0)
    const waitingVerification = orders.filter(
      (o) => o.payment?.status === 'WAITING_VERIFICATION',
    ).length
    const byStatus = SUMMARY_STATUSES.map((status) => ({
      status,
      label: ORDER_STATUS_LABEL[status],
      count: orders.filter((o) => o.status === status).length,
    }))
    return { activeProducts, verifiedRevenue, waitingVerification, byStatus }
  }, [orders, products])

  const recentOrders = useMemo(() => orders.slice(0, 5), [orders])

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Dashboard</h1>
          <p className="mt-1 text-[15px] text-text-secondary">
            Ringkasan toko CoffeeTime berdasarkan data API terkini.
          </p>
        </div>
        <Link to="/admin/products/new">
          <Button size="lg" className="h-[50px] rounded-[10px] px-6">
            Tambah Produk
            <Plus className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Memuat data dashboard..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : (
        <>
          {/* Stat Cards — Figma 17 • Admin Dashboard (100% dihitung dari API) */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="flex flex-col gap-2 p-6">
              <p className="text-[13px] font-medium text-text-secondary">
                Total Pesanan
              </p>
              <p className="text-3xl font-bold text-text-primary">
                {orders.length}
              </p>
              <p className="text-[13px] font-semibold text-primary">
                {stats.waitingVerification} perlu verifikasi pembayaran
              </p>
            </Card>

            <Card className="flex flex-col gap-2 p-6">
              <p className="text-[13px] font-medium text-text-secondary">
                Total Pendapatan (Terbayar)
              </p>
              <p className="text-3xl font-bold text-text-primary">
                {formatRupiah(stats.verifiedRevenue)}
              </p>
              <p className="text-[13px] text-text-secondary">
                Tidak termasuk pesanan belum dibayar / dibatalkan
              </p>
            </Card>

            <Card className="flex flex-col gap-2 p-6">
              <p className="text-[13px] font-medium text-text-secondary">
                Produk Aktif
              </p>
              <p className="text-3xl font-bold text-text-primary">
                {stats.activeProducts}
              </p>
              <p className="text-[13px] font-semibold text-primary">
                dari {products.length} total produk
              </p>
            </Card>
          </div>

          {/* Ringkasan Status Pesanan */}
          <Card className="p-6">
            <h2 className="mb-4 text-lg font-bold text-text-primary">
              Ringkasan Pesanan per Status
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {stats.byStatus.map((item) => (
                <div
                  key={item.status}
                  className="rounded-[10px] border border-border bg-bg-alt px-3.5 py-3 text-center"
                >
                  <p className="text-2xl font-bold text-text-primary">
                    {item.count}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-text-secondary">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* Pesanan Terbaru */}
          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-text-primary">
                Pesanan Terbaru
              </h2>
              <Link
                to="/admin/orders"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                Lihat semua
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <p className="py-6 text-center text-sm text-text-secondary">
                Belum ada pesanan masuk.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs font-semibold text-text-secondary">
                      <th className="py-3 pr-4">No. Pesanan</th>
                      <th className="py-3 pr-4">Pelanggan</th>
                      <th className="py-3 pr-4">Tanggal</th>
                      <th className="py-3 pr-4">Total</th>
                      <th className="py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-bg-alt/60">
                        <td className="py-3.5 pr-4 font-semibold text-text-primary">
                          {order.orderNumber}
                        </td>
                        <td className="py-3.5 pr-4 text-text-secondary">
                          {order.user?.name ?? '-'}
                        </td>
                        <td className="py-3.5 pr-4 text-text-secondary">
                          {formatDateID(order.createdAt)}
                        </td>
                        <td className="py-3.5 pr-4 font-medium text-text-primary">
                          {formatRupiah(order.totalAmount)}
                        </td>
                        <td className="py-3.5">
                          <OrderStatusBadge status={order.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <p className="text-xs text-text-muted">
            Catatan: Backend belum menyediakan endpoint statistik agregasi
            khusus (mis. perbandingan harian/kemarin), sehingga seluruh angka di
            atas dihitung langsung dari response `GET /api/orders` dan
            `GET /api/products/admin/all`.
          </p>
        </>
      )}
    </div>
  )
}
