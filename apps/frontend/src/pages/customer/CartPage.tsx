import { ArrowRight, Coffee, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { EmptyState } from '../../components/shared/EmptyState'
import { Button, Card } from '../../components/ui'
import { useAuth } from '../../features/auth/AuthContext'
import { useCart } from '../../features/cart/CartContext'
import { formatRupiah } from '../../lib/formatters'

export function CartPage() {
  const { items, subtotal, updateQuantity, removeItem } = useCart()
  const { isAuthenticated, isCustomer } = useAuth()
  const navigate = useNavigate()

  const handleProceedCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/checkout' } })
      return
    }
    if (!isCustomer) {
      navigate('/products')
      return
    }
    navigate('/checkout')
  }

  return (
    <div className="mx-auto max-w-[var(--spacing-container)] px-4 py-12 sm:px-6 lg:px-[72px] lg:py-16">
      <div className="mb-8 flex flex-col gap-1.5">
        <h1 className="text-3xl font-bold text-text-primary sm:text-4xl">
          Keranjang Belanja
        </h1>
        <p className="text-text-secondary">
          Pilihan kopi Anda, siap untuk dinikmati.
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="h-7 w-7" />}
          title="Keranjang Masih Kosong"
          description="Tambahkan biji kopi pilihan dari katalog untuk mulai berbelanja."
          action={
            <Link to="/products">
              <Button>
                Jelajahi Produk
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-3">
          <div className="flex flex-col gap-4 lg:col-span-2">
            {items.map(({ key, product, variant, quantity }) => (
              <Card
                key={key}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <Link
                  to={`/products/${product.id}`}
                  className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-surface-warm"
                >
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Coffee className="h-8 w-8 text-primary/50" />
                  )}
                </Link>

                <div className="flex flex-1 flex-col gap-1">
                  <Link
                    to={`/products/${product.id}`}
                    className="text-lg font-semibold text-text-primary hover:text-primary"
                  >
                    {product.name}
                  </Link>
                  <p className="text-xs font-semibold text-text-secondary">
                    Gramasi: {variant.weightGram}g
                  </p>
                  <p className="text-sm font-medium text-primary">
                    {formatRupiah(variant.price)} / kemasan
                  </p>
                  <p className="text-xs text-text-secondary">
                    Stok tersedia: {variant.stock}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex h-10 items-center rounded-[8px] border border-border bg-bg">
                    <button
                      type="button"
                      onClick={() => updateQuantity(key, quantity - 1)}
                      aria-label={`Kurangi ${product.name} ${variant.weightGram}g`}
                      className="flex h-full w-9 cursor-pointer items-center justify-center text-text-primary hover:bg-surface-warm"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-9 text-center text-sm font-semibold">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={quantity >= variant.stock}
                      onClick={() => updateQuantity(key, quantity + 1)}
                      aria-label={`Tambah ${product.name} ${variant.weightGram}g`}
                      className="flex h-full w-9 cursor-pointer items-center justify-center text-text-primary hover:bg-surface-warm disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="min-w-[96px] text-right text-sm font-semibold text-text-primary">
                    {formatRupiah(variant.price * quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeItem(key)}
                    aria-label={`Hapus ${product.name} ${variant.weightGram}g`}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[8px] text-text-secondary hover:bg-danger-bg hover:text-danger-text"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            ))}

            <div>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                Lanjut Belanja
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <Card className="flex flex-col gap-5 p-6">
            <h2 className="text-lg font-bold text-text-primary">
              Ringkasan Pembayaran
            </h2>

            <div className="flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">Subtotal</span>
                <span className="font-semibold text-text-primary">
                  {formatRupiah(subtotal)}
                </span>
              </div>
              <div className="border-t border-border pt-3 flex items-center justify-between">
                <span className="font-semibold text-text-primary">Total</span>
                <span className="text-xl font-bold text-primary">
                  {formatRupiah(subtotal)}
                </span>
              </div>
            </div>

            <p className="rounded-[10px] border border-border bg-bg-alt px-3.5 py-2.5 text-xs leading-relaxed text-text-secondary">
              Catatan: Perhitungan diskon voucher dan ongkos kirim belum
              tersedia pada API backend saat ini. Total dihitung berdasarkan
              harga produk × jumlah kemasan.
            </p>

            <Button
              size="lg"
              fullWidth
              onClick={handleProceedCheckout}
              className="rounded-[10px]"
            >
              Lanjut Checkout
              <ArrowRight className="h-4 w-4" />
            </Button>

            {isAuthenticated && !isCustomer && (
              <p className="text-center text-xs text-danger-text">
                Checkout hanya dapat dilakukan oleh akun Customer.
              </p>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}
