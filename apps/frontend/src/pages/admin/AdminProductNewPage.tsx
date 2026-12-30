import { ArrowLeft } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  createDefaultVariantDrafts,
  validateAndBuildVariants,
  VariantFieldsEditor,
  type VariantDraft,
} from '../../components/shared/VariantFieldsEditor'
import { Button, Card, Input } from '../../components/ui'
import { adminApi } from '../../features/admin/admin.api'
import { getApiErrorMessage } from '../../lib/apiClient'

export function AdminProductNewPage() {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [description, setDescription] = useState('')
  const [variantDrafts, setVariantDrafts] = useState<VariantDraft[]>(
    createDefaultVariantDrafts,
  )
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Nama produk wajib diisi.')
      return
    }

    const { variants, error: variantError } =
      validateAndBuildVariants(variantDrafts)
    if (variantError || !variants) {
      setError(variantError ?? 'Varian tidak valid.')
      return
    }

    const primaryVariant =
      variants.find((v) => v.weightGram === 200) ?? variants[0]

    setSubmitting(true)
    setError(null)
    try {
      await adminApi.createProduct({
        name: name.trim(),
        price: primaryVariant.price,
        stock: primaryVariant.stock,
        imageUrl: imageUrl.trim() || undefined,
        description: description.trim() || undefined,
        variants,
      })
      navigate('/admin/products', { replace: true })
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menambahkan produk baru.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Link
        to="/admin/products"
        className="inline-flex w-fit items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Produk
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-text-primary">Tambah Produk</h1>
        <p className="mt-1 text-[15px] text-text-secondary">
          Isi detail biji kopi dan atur varian gramasi (200g, 500g, 1000g).
        </p>
      </div>

      <Card className="max-w-3xl p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {error && (
            <div className="rounded-[10px] bg-danger-bg px-4 py-3 text-sm font-medium text-danger-text">
              {error}
            </div>
          )}

          <Input
            label="Nama Produk *"
            name="name"
            placeholder="Contoh: Gayo Arabica"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            label="URL Gambar Produk (imageUrl)"
            name="imageUrl"
            type="url"
            placeholder="https://..."
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            helperText="Backend saat ini menerima URL gambar string (belum tersedia endpoint upload file gambar produk)."
          />

          <div className="flex flex-col gap-2">
            <label
              htmlFor="description"
              className="text-sm font-medium text-text-primary"
            >
              Deskripsi
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              placeholder="Tulis deskripsi singkat dan catatan rasa..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-[var(--radius-md)] border border-border bg-surface p-3.5 text-[15px] text-text-primary placeholder:text-text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <VariantFieldsEditor
            drafts={variantDrafts}
            onChange={setVariantDrafts}
          />

          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" size="lg" disabled={submitting}>
              {submitting ? 'Menyimpan...' : 'Simpan Produk'}
            </Button>
            <Link to="/admin/products">
              <Button variant="secondary" size="lg" disabled={submitting}>
                Batal
              </Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  )
}
