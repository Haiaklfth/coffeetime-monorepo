import { Search, Users } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { EmptyState } from '../../components/shared/EmptyState'
import { ErrorState } from '../../components/shared/ErrorState'
import { Card, Input, LoadingSpinner } from '../../components/ui'
import { adminApi } from '../../features/admin/admin.api'
import { getApiErrorMessage } from '../../lib/apiClient'
import { formatDateID, formatRupiah } from '../../lib/formatters'
import type { CustomersListResponse } from '../../types'

export function AdminCustomersPage() {
  const [data, setData] = useState<CustomersListResponse | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadCustomers = useCallback(async (search?: string) => {
    setLoading(true)
    setError(null)
    try {
      const result = await adminApi.getCustomers(search)
      setData(result)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat daftar pelanggan.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCustomers(searchQuery)
    }, 250)
    return () => window.clearTimeout(timer)
  }, [searchQuery, loadCustomers])

  const customers = data?.customers ?? []
  const stats = data?.stats ?? {
    totalCustomers: 0,
    newLast7Days: 0,
    activeCustomers: 0,
  }

  return (
    <div className="flex flex-col gap-7">
      {/* Heading — Figma 20 • Admin Pelanggan */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Pelanggan</h1>
          <p className="mt-1 text-[15px] text-text-secondary">
            Daftar pelanggan yang terdaftar di toko.
          </p>
        </div>

        <div className="relative w-full sm:w-[280px]">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-secondary" />
          <Input
            type="search"
            placeholder="Cari nama, email, atau telepon..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-11 pl-10 text-sm"
          />
        </div>
      </div>

      {/* Stat Cards — 100% dari database */}
      <div className="grid gap-5 sm:grid-cols-3">
        <Card className="flex flex-col gap-1.5 rounded-[16px] px-6 py-5">
          <p className="text-[13.5px] font-medium text-text-secondary">
            Total Pelanggan
          </p>
          <p className="text-[30px] font-bold text-text-primary">
            {loading && !data ? '—' : stats.totalCustomers}
          </p>
        </Card>
        <Card className="flex flex-col gap-1.5 rounded-[16px] px-6 py-5">
          <p className="text-[13.5px] font-medium text-text-secondary">
            Baru 7 Hari Terakhir
          </p>
          <p className="text-[30px] font-bold text-text-primary">
            {loading && !data ? '—' : stats.newLast7Days}
          </p>
        </Card>
        <Card className="flex flex-col gap-1.5 rounded-[16px] px-6 py-5">
          <p className="text-[13.5px] font-medium text-text-secondary">
            Pelanggan Aktif
          </p>
          <p className="text-[30px] font-bold text-text-primary">
            {loading && !data ? '—' : stats.activeCustomers}
          </p>
        </Card>
      </div>

      {/* Tabel Pelanggan */}
      {loading && !data ? (
        <LoadingSpinner label="Memuat daftar pelanggan..." />
      ) : error ? (
        <ErrorState
          message={error}
          onRetry={() => void loadCustomers(searchQuery)}
        />
      ) : customers.length === 0 ? (
        <EmptyState
          icon={<Users className="h-7 w-7" />}
          title={
            searchQuery.trim()
              ? 'Pelanggan Tidak Ditemukan'
              : 'Belum Ada Pelanggan'
          }
          description={
            searchQuery.trim()
              ? `Tidak ada pelanggan yang cocok dengan pencarian "${searchQuery}".`
              : 'Belum ada akun pelanggan yang terdaftar di database.'
          }
        />
      ) : (
        <Card className="overflow-hidden rounded-[16px] p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-[13px] font-semibold text-text-secondary">
                  <th className="px-6 py-4">Nama</th>
                  <th className="px-4 py-4">Email</th>
                  <th className="px-4 py-4">Telepon</th>
                  <th className="px-4 py-4 text-center">Pesanan</th>
                  <th className="px-4 py-4">Total Belanja</th>
                  <th className="px-6 py-4">Bergabung</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {customers.map((customer) => {
                  const initial =
                    customer.name.trim().charAt(0).toUpperCase() || 'P'
                  return (
                    <tr key={customer.id} className="hover:bg-bg-alt/50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-warm text-sm font-semibold text-primary">
                            {initial}
                          </span>
                          <span className="font-semibold text-text-primary">
                            {customer.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-text-secondary">
                        {customer.email}
                      </td>
                      <td className="px-4 py-4 text-text-secondary">
                        {customer.phone || '-'}
                      </td>
                      <td className="px-4 py-4 text-center text-text-secondary">
                        {customer.orderCount}
                      </td>
                      <td className="px-4 py-4 font-medium text-text-primary">
                        {formatRupiah(customer.totalSpent)}
                      </td>
                      <td className="px-6 py-4 text-text-secondary">
                        {formatDateID(customer.createdAt)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
