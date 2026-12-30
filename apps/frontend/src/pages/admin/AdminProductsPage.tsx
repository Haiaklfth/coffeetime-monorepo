import { Archive, Coffee, Edit3, Plus, RotateCcw, Search } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../../components/shared/EmptyState'
import { ErrorState } from '../../components/shared/ErrorState'
import {
  validateAndBuildVariants,
  VariantFieldsEditor,
  type VariantDraft,
} from '../../components/shared/VariantFieldsEditor'
import {
  Badge,
  Button,
  Card,
  Input,
  LoadingSpinner,
  Modal,
} from '../../components/ui'
import { adminApi } from '../../features/admin/admin.api'
import { getApiErrorMessage } from '../../lib/apiClient'
import { formatRupiah } from '../../lib/formatters'
import { ALLOWED_WEIGHT_GRAMS, type Product } from '../../types'

type StatusFilter = 'ALL' | 'ACTIVE' | 'ARCHIVED'

function buildVariantDraftsFromProduct(product: Product): VariantDraft[] {
  const existing = product.variants ?? []
  return ALLOWED_WEIGHT_GRAMS.map((weightGram) => {
    const found = existing.find((v) => v.weightGram === weightGram)
    if (found) {
      return {
        weightGram,
        enabled: true,
        price: String(found.price),
        stock: String(found.stock),
        isActive: found.isActive,
      }
    }
    return {
      weightGram,
      enabled: false,
      price: '',
      stock: '0',
      isActive: true,
    }
  })
}

export function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Edit modal
  const [editing, setEditing] = useState<Product | null>(null)
  const [formName, setFormName] = useState('')
  const [formDesc, setFormDesc] = useState('')
  const [formImageUrl, setFormImageUrl] = useState('')
  const [variantDrafts, setVariantDrafts] = useState<VariantDraft[]>([])
  const [saving, setSaving] = useState(false)
  const [modalError, setModalError] = useState<string | null>(null)

  // Archive confirm modal
  const [archiving, setArchiving] = useState<Product | null>(null)
  const [archiveBusy, setArchiveBusy] = useState(false)

  // Restore confirm modal
  const [restoring, setRestoring] = useState<Product | null>(null)
  const [restoreBusy, setRestoreBusy] = useState(false)

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await adminApi.getAllProducts()
      setProducts(data)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat katalog produk admin.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadProducts()
  }, [loadProducts])

  const openEditModal = (product: Product) => {
    setEditing(product)
    setFormName(product.name)
    setFormDesc(product.description ?? '')
    setFormImageUrl(product.imageUrl ?? '')
    setVariantDrafts(buildVariantDraftsFromProduct(product))
    setModalError(null)
  }

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault()
    if (!editing) return
    if (!formName.trim()) {
      setModalError('Nama produk wajib diisi.')
      return
    }

    const { variants, error: variantError } =
      validateAndBuildVariants(variantDrafts)
    if (variantError || !variants) {
      setModalError(variantError ?? 'Varian tidak valid.')
      return
    }

    setSaving(true)
    setModalError(null)
    try {
      await adminApi.updateProduct(editing.id, {
        name: formName.trim(),
        description: formDesc.trim() || undefined,
        imageUrl: formImageUrl.trim() || undefined,
        variants,
      })
      setEditing(null)
      await loadProducts()
    } catch (err) {
      setModalError(getApiErrorMessage(err, 'Gagal memperbarui produk.'))
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmArchive = async () => {
    if (!archiving) return
    setArchiveBusy(true)
    try {
      await adminApi.archiveProduct(archiving.id)
      setArchiving(null)
      await loadProducts()
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal mengarsipkan produk.'))
      setArchiving(null)
    } finally {
      setArchiveBusy(false)
    }
  }

  const handleConfirmRestore = async () => {
    if (!restoring) return
    setRestoreBusy(true)
    try {
      await adminApi.restoreProduct(restoring.id)
      setRestoring(null)
      await loadProducts()
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memulihkan produk.'))
      setRestoring(null)
    } finally {
      setRestoreBusy(false)
    }
  }

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return products.filter((p) => {
      if (statusFilter === 'ACTIVE' && !p.isActive) return false
      if (statusFilter === 'ARCHIVED' && p.isActive) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q)
      )
    })
  }, [products, searchQuery, statusFilter])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Produk</h1>
          <p className="mt-1 text-[15px] text-text-secondary">
            Kelola katalog biji kopi dan varian gramasi CoffeeTime.
          </p>
        </div>
        <Link to="/admin/products/new">
          <Button size="lg" className="h-[50px] rounded-[10px] px-6">
            Tambah Produk
            <Plus className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* Filter + Pencarian */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          {(
            [
              { key: 'ALL', label: `Semua (${products.length})` },
              {
                key: 'ACTIVE',
                label: `Aktif (${products.filter((p) => p.isActive).length})`,
              },
              {
                key: 'ARCHIVED',
                label: `Diarsipkan (${products.filter((p) => !p.isActive).length})`,
              },
            ] as Array<{ key: StatusFilter; label: string }>
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`cursor-pointer rounded-[var(--radius-pill)] border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === tab.key
                  ? 'border-primary bg-primary text-white'
                  : 'border-border bg-surface text-text-secondary hover:bg-surface-warm'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-[260px]">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-secondary" />
          <Input
            type="search"
            placeholder="Cari nama produk..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-11 pl-10 text-sm"
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Memuat daftar produk..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadProducts} />
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon={<Coffee className="h-7 w-7" />}
          title="Produk Tidak Ditemukan"
          description="Belum ada produk yang sesuai dengan filter atau pencarian saat ini."
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-bg-alt text-xs font-semibold text-text-secondary">
                  <th className="px-5 py-3.5">Produk</th>
                  <th className="px-5 py-3.5">Varian Gramasi & Harga</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredProducts.map((product) => {
                  const variants = product.variants ?? []
                  return (
                    <tr key={product.id} className="hover:bg-bg-alt/50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-surface-warm">
                            {product.imageUrl ? (
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Coffee className="h-5 w-5 text-primary/50" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-text-primary">
                              {product.name}
                            </p>
                            <p className="line-clamp-1 max-w-xs text-xs text-text-secondary">
                              {product.description || '-'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        {variants.length === 0 ? (
                          <span className="text-xs text-text-secondary">
                            {formatRupiah(product.price)} · Stok {product.stock}
                          </span>
                        ) : (
                          <div className="flex flex-col gap-1 text-xs">
                            {variants.map((v) => (
                              <div
                                key={v.id}
                                className={`flex flex-wrap items-center gap-1.5 ${
                                  v.isActive ? 'text-text-primary' : 'text-text-muted line-through'
                                }`}
                              >
                                <span className="font-semibold">
                                  {v.weightGram}g:
                                </span>
                                <span>{formatRupiah(v.price)}</span>
                                <span className="text-text-secondary">
                                  (Stok {v.stock})
                                </span>
                                {!v.isActive && (
                                  <span className="no-underline text-[10px] font-semibold text-danger-text">
                                    [Nonaktif]
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={product.isActive ? 'success' : 'default'}>
                          {product.isActive ? 'Aktif' : 'Diarsipkan'}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(product)}
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          {product.isActive ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => setArchiving(product)}
                            >
                              <Archive className="h-3.5 w-3.5" />
                              Arsipkan
                            </Button>
                          ) : (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => setRestoring(product)}
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Pulihkan
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal Edit Produk & Varian */}
      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit Produk & Varian"
        maxWidthClass="max-w-[600px]"
      >
        <form
          onSubmit={handleSaveEdit}
          className="flex max-h-[75vh] flex-col gap-4 overflow-y-auto pr-1"
        >
          {modalError && (
            <div className="rounded-[10px] bg-danger-bg px-3.5 py-2.5 text-xs font-medium text-danger-text">
              {modalError}
            </div>
          )}
          <Input
            label="Nama Produk *"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            required
          />
          <Input
            label="URL Gambar (imageUrl)"
            type="url"
            placeholder="https://..."
            value={formImageUrl}
            onChange={(e) => setFormImageUrl(e.target.value)}
          />
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-text-primary">
              Deskripsi
            </label>
            <textarea
              rows={2}
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              className="w-full rounded-[var(--radius-md)] border border-border bg-surface p-3 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <VariantFieldsEditor
            drafts={variantDrafts}
            onChange={setVariantDrafts}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setEditing(null)}
              disabled={saving}
            >
              Batal
            </Button>
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Konfirmasi Arsip */}
      <Modal
        isOpen={Boolean(archiving)}
        onClose={() => setArchiving(null)}
        title="Arsipkan Produk"
        maxWidthClass="max-w-[420px]"
      >
        <p className="text-sm text-text-secondary">
          Produk <strong>{archiving?.name}</strong> akan dinonaktifkan dari
          katalog customer (soft delete). Lanjutkan?
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setArchiving(null)}
            disabled={archiveBusy}
          >
            Batal
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={handleConfirmArchive}
            disabled={archiveBusy}
          >
            {archiveBusy ? 'Mengarsipkan...' : 'Ya, Arsipkan'}
          </Button>
        </div>
      </Modal>

      {/* Modal Konfirmasi Pulihkan */}
      <Modal
        isOpen={Boolean(restoring)}
        onClose={() => setRestoring(null)}
        title="Pulihkan Produk"
        maxWidthClass="max-w-[420px]"
      >
        <p className="text-sm text-text-secondary">
          Produk <strong>{restoring?.name}</strong> akan diaktifkan kembali dan
          muncul di katalog customer. Lanjutkan?
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setRestoring(null)}
            disabled={restoreBusy}
          >
            Batal
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleConfirmRestore}
            disabled={restoreBusy}
          >
            {restoreBusy ? 'Memulihkan...' : 'Ya, Pulihkan'}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
