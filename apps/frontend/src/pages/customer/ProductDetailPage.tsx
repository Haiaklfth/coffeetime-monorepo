import { ArrowLeft, Check, Coffee, Minus, Plus, Star } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorState } from '../../components/shared/ErrorState'
import { StarRating } from '../../components/shared/StarRating'
import { ProductDetailSkeleton } from '../../components/shared/ProductDetailSkeleton'
import { Badge, Button, Card } from '../../components/ui'
import { useAuth } from '../../features/auth/AuthContext'
import { useCart } from '../../features/cart/CartContext'
import { productsApi } from '../../features/products/products.api'
import { getApiErrorMessage } from '../../lib/apiClient'
import { formatDateID, formatRupiah } from '../../lib/formatters'
import type { Product, ProductReviewsResponse, ProductVariant } from '../../types'

const brewSteps = [
  { step: '01 / Simpan', detail: 'Jaga green beans tetap kering dan tertutup.' },
  { step: '02 / Sangrai', detail: 'Atur profil sangrai sesuai tujuan Anda.' },
  { step: '03 / Olah', detail: 'Giling biji setelah disangrai, sebelum diseduh.' },
]

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { addItem } = useCart()
  const { isAuthenticated, isCustomer } = useAuth()

  const [product, setProduct] = useState<Product | null>(null)
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [imgError, setImgError] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Reviews
  const [reviewsData, setReviewsData] = useState<ProductReviewsResponse | null>(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)
  const [reviewError, setReviewError] = useState<string | null>(null)
  const [reviewSuccess, setReviewSuccess] = useState<string | null>(null)

  const loadDetail = useCallback(async () => {
    if (!id) {
      setError('ID produk tidak ditemukan.')
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const [detail, reviews] = await Promise.all([
        productsApi.getById(id),
        productsApi.getReviews(id),
      ])
      setProduct(detail)
      setReviewsData(reviews)
      setSelectedVariantId(null)
      setQuantity(1)
      setImgError(false)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat detail produk.'))
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    void loadDetail()
  }, [loadDetail])

  const variants: ProductVariant[] = product?.variants ?? []
  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) ?? null

  const displayPrice = selectedVariant
    ? selectedVariant.price
    : variants.length > 0
      ? Math.min(...variants.map((v) => v.price))
      : product?.price ?? 0

  const handleSelectVariant = (variant: ProductVariant) => {
    if (!variant.isActive || variant.stock <= 0) return
    setSelectedVariantId(variant.id)
    setQuantity(1)
  }

  const handleAddToCart = () => {
    if (!product || !product.isActive || !selectedVariant || selectedVariant.stock <= 0) {
      return
    }
    addItem(product, selectedVariant, quantity)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1500)
  }

  const handleSubmitReview = async (e: FormEvent) => {
    e.preventDefault()
    if (!id || !reviewsData?.canReview) return
    setSubmittingReview(true)
    setReviewError(null)
    setReviewSuccess(null)
    try {
      await productsApi.createReview(id, {
        rating: reviewRating,
        comment: reviewComment.trim() || undefined,
        orderId: reviewsData.eligibleOrderId ?? undefined,
      })
      setReviewComment('')
      setReviewSuccess('Terima kasih! Ulasan Anda berhasil disimpan.')
      const updatedReviews = await productsApi.getReviews(id)
      setReviewsData(updatedReviews)
      setProduct((prev) =>
        prev
          ? {
              ...prev,
              averageRating: updatedReviews.averageRating,
              reviewCount: updatedReviews.reviewCount,
            }
          : prev,
      )
    } catch (err) {
      setReviewError(getApiErrorMessage(err, 'Gagal mengirim ulasan.'))
    } finally {
      setSubmittingReview(false)
    }
  }

  if (loading) {
    return (
      <div className="page-shell py-12 sm:py-16">
        <ProductDetailSkeleton />
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <ErrorState
          message={error ?? 'Produk tidak ditemukan.'}
          onRetry={loadDetail}
        />
        <div className="mt-6 text-center">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Katalog Produk
          </Link>
        </div>
      </div>
    )
  }

  const hasAvailableVariant = variants.some((v) => v.isActive && v.stock > 0)
  const canAdd =
    product.isActive &&
    selectedVariant !== null &&
    selectedVariant.isActive &&
    selectedVariant.stock > 0

  return (
    <div className="page-shell pb-40 pt-8 sm:py-10 md:pb-14 lg:py-14">
      <Link
        to="/products"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-primary-hover transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Katalog Produk
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div className="overflow-hidden rounded-[16px] border border-border bg-surface-warm">
          {product.imageUrl && !imgError ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="aspect-[4/3] w-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 text-primary/50">
              <Coffee className="h-16 w-16" />
              <span className="text-sm text-text-secondary">
                Foto produk belum tersedia
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            {selectedVariant ? (
              <Badge variant={selectedVariant.stock > 0 ? 'success' : 'danger'}>
                {selectedVariant.stock > 0
                  ? `Tersedia (${selectedVariant.stock} kemasan · ${selectedVariant.weightGram}g)`
                  : `Stok Habis (${selectedVariant.weightGram}g)`}
              </Badge>
            ) : (
              <Badge variant={hasAvailableVariant ? 'primary' : 'danger'}>
                {hasAvailableVariant ? 'Pilih gramasi kemasan' : 'Stok Habis'}
              </Badge>
            )}
            {!product.isActive && <Badge variant="default">Diarsipkan</Badge>}
          </div>

          <h1 className="text-[length:var(--text-h1)] font-bold text-text-primary">
            {product.name}
          </h1>

          <StarRating
            rating={reviewsData?.averageRating ?? product.averageRating}
            reviewCount={reviewsData?.reviewCount ?? product.reviewCount}
            showCount
            size="md"
          />

          <p className="font-mono text-2xl font-semibold text-primary">
            {!selectedVariant && variants.length > 1
              ? `Mulai ${formatRupiah(displayPrice)}`
              : formatRupiah(displayPrice)}
          </p>

          <p className="leading-relaxed text-text-secondary">
            {product.description ||
              'Biji kopi pilihan dari Nusantara dengan karakter khas daerah asalnya. Nikmati cita rasa dan aroma yang menjadikan setiap seduhan istimewa.'}
          </p>

          {/* Pemilihan Gramasi */}
          <div className="border-t border-border pt-5">
            <p className="mb-3 text-sm font-semibold text-text-primary">
              Pilih Gramasi Kemasan *
            </p>
            {variants.length === 0 ? (
              <p className="rounded-[10px] border border-border bg-bg-alt px-4 py-3 text-sm text-text-secondary">
                Belum ada varian gramasi aktif untuk produk ini.
              </p>
            ) : (
              <div className="flex flex-wrap gap-3">
                {variants.map((variant) => {
                  const disabled = !variant.isActive || variant.stock <= 0
                  const isSelected = selectedVariantId === variant.id
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleSelectVariant(variant)}
                      className={`flex min-h-14 min-w-[116px] cursor-pointer flex-col items-center justify-center rounded-[10px] border px-4 py-2.5 text-center transition-colors duration-[var(--duration-fast)] disabled:cursor-not-allowed disabled:opacity-45 ${
                        isSelected
                          ? 'border-primary bg-surface-warm text-primary ring-1 ring-primary'
                          : 'border-border bg-surface text-text-primary hover:border-primary/60 hover:bg-bg-alt'
                      }`}
                    >
                      <span className="font-mono text-sm font-semibold">
                        {variant.weightGram}g
                      </span>
                      <span className="font-mono text-xs text-text-secondary">
                        {formatRupiah(variant.price)}
                      </span>
                      <span className="mt-0.5 text-xs text-text-muted">
                        {disabled ? 'Habis' : `Stok: ${variant.stock}`}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Jumlah & Tambah ke Keranjang */}
          <div className="border-t border-border pt-5">
            <p className="mb-3 text-sm font-medium text-text-primary">
              Jumlah Kemasan
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <div className="inline-flex h-12 items-center rounded-[10px] border border-border bg-surface">
                <button
                  type="button"
                  disabled={!canAdd || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  className="flex h-full w-11 cursor-pointer items-center justify-center text-text-primary transition-colors hover:bg-surface-warm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center text-[15px] font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={!canAdd || quantity >= (selectedVariant?.stock ?? 0)}
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(selectedVariant?.stock ?? 1, q + 1),
                    )
                  }
                  aria-label="Tambah jumlah"
                  className="flex h-full w-11 cursor-pointer items-center justify-center text-text-primary transition-colors hover:bg-surface-warm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <Button
                size="lg"
                disabled={!canAdd}
                onClick={handleAddToCart}
                className="hidden min-h-12 flex-1 rounded-[10px] sm:min-w-[240px] sm:flex-none md:inline-flex"
              >
                {!product.isActive || !hasAvailableVariant ? (
                  'Stok Habis'
                ) : !selectedVariant ? (
                  'Pilih Gramasi Dulu'
                ) : added ? (
                  <>
                    <Check className="h-4 w-4" />
                    Ditambahkan ke Keranjang
                  </>
                ) : (
                  <>
                    Tambah ke Keranjang
                    <Plus className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
            <p className="mt-3 text-xs text-text-secondary">
              Biji mentah, belum disangrai. Disortasi dan dikemas aman.
            </p>
          </div>
        </div>
      </div>

      {/* Panduan Seduh */}
      <div className="mt-14 grid gap-4 border-t border-border pt-8 sm:grid-cols-3">
        {brewSteps.map((item) => (
          <Card key={item.step} className="bg-surface-warm/60 p-5">
            <p className="text-sm font-semibold text-primary">{item.step}</p>
            <p className="mt-1 text-sm text-text-secondary">{item.detail}</p>
          </Card>
        ))}
      </div>

      {/* Ulasan Pelanggan */}
      <section className="mt-14 border-t border-border pt-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-text-primary">
              Ulasan Pelanggan
            </h2>
            <div className="mt-2">
              <StarRating
                rating={reviewsData?.averageRating ?? null}
                reviewCount={reviewsData?.reviewCount ?? 0}
                showCount
                size="md"
              />
            </div>
          </div>
        </div>

        {/* Form Ulasan — hanya jika customer memenuhi syarat */}
        {reviewsData?.canReview && (
          <Card className="mb-8 max-w-2xl p-6">
            <h3 className="mb-3 text-lg font-bold text-text-primary">
              Tulis Ulasan Anda
            </h3>
            <form onSubmit={handleSubmitReview} className="flex flex-col gap-4">
              <div>
                <p className="mb-2 text-sm font-medium text-text-primary">
                  Rating *
                </p>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      aria-label={`Beri ${star} bintang`}
                      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded p-1 transition-transform hover:scale-105 active:scale-[0.98]"
                    >
                      <Star
                        className={`h-7 w-7 ${
                          star <= reviewRating
                            ? 'fill-primary text-primary'
                            : 'text-border'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm font-semibold text-primary">
                    {reviewRating} / 5
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="review-comment"
                  className="text-sm font-medium text-text-primary"
                >
                  Komentar (opsional)
                </label>
                <textarea
                  id="review-comment"
                  rows={3}
                  placeholder="Bagikan pengalaman rasa dan aroma kopi ini..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full rounded-[var(--radius-md)] border border-border bg-surface p-3.5 text-sm text-text-primary placeholder:text-text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </div>

              {reviewError && (
                <p className="text-xs font-medium text-danger-text">
                  {reviewError}
                </p>
              )}

              <div>
                <Button type="submit" disabled={submittingReview}>
                  {submittingReview ? 'Mengirim...' : 'Kirim Ulasan'}
                </Button>
              </div>
            </form>
          </Card>
        )}

        {reviewSuccess && (
          <div className="mb-6 max-w-2xl rounded-[10px] bg-success-bg px-4 py-3 text-sm font-medium text-success-text">
            {reviewSuccess}
          </div>
        )}

        {!reviewsData?.canReview && isAuthenticated && isCustomer && (
          <p className="mb-6 text-xs text-text-secondary">
            {reviewsData?.hasReviewed
              ? 'Anda sudah memberikan ulasan untuk produk ini.'
              : 'Ulasan hanya dapat diberikan setelah pesanan berisi produk ini selesai diterima (COMPLETED).'}
          </p>
        )}

        {/* Daftar Ulasan */}
        {!reviewsData || reviewsData.reviews.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-sm font-medium text-text-secondary">
              Belum ada ulasan untuk produk ini.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {reviewsData.reviews.map((review) => (
              <Card key={review.id} className="flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-text-primary">
                      {review.user.name}
                    </p>
                    <p className="text-xs text-text-muted">
                      {formatDateID(review.createdAt)}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${
                          star <= review.rating
                            ? 'fill-primary text-primary'
                            : 'text-border'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                {review.comment && (
                  <p className="text-sm leading-relaxed text-text-secondary">
                    {review.comment}
                  </p>
                )}
              </Card>
            ))}
          </div>
        )}
      </section>

      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-border bg-surface-elevated/95 px-4 py-3 shadow-[0_-5px_20px_rgb(45_33_26/0.08)] backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3"><div className="min-w-0 flex-1"><p className="text-xs text-text-secondary">{selectedVariant ? `${selectedVariant.weightGram}g · ${selectedVariant.stock} tersedia` : 'Pilih gramasi'}</p><p className="truncate font-mono text-base font-semibold text-primary">{formatRupiah(displayPrice)}</p></div><Button size="md" disabled={!canAdd} onClick={handleAddToCart} className="min-h-11 min-w-[154px] px-4">{!product.isActive || !hasAvailableVariant ? 'Stok Habis' : added ? <><Check className="h-4 w-4" /> Ditambahkan</> : <>Tambah <Plus className="h-4 w-4" /></>}</Button></div>
      </div>
      {added && <div role="status" aria-live="polite" className="fixed inset-x-4 bottom-[calc(8.75rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-sm rounded-xl border border-success-text/20 bg-success-bg px-4 py-3 text-center text-sm font-semibold text-success-text shadow-[var(--shadow-button-strong)] md:hidden">✓ Green beans ditambahkan ke keranjang</div>}
    </div>
  )
}
