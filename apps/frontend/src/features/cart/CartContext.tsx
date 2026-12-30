import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Product, ProductVariant } from '../../types'

export interface CartItem {
  key: string
  product: Product
  variant: ProductVariant
  quantity: number
}

interface CartContextValue {
  items: CartItem[]
  totalItems: number
  subtotal: number
  addItem: (product: Product, variant: ProductVariant, quantity?: number) => void
  updateQuantity: (itemKey: string, quantity: number) => void
  removeItem: (itemKey: string) => void
  clearCart: () => void
}

const CART_STORAGE_KEY = 'coffeetime_cart'

function makeItemKey(productId: string, variantId: string): string {
  return `${productId}:${variantId}`
}

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    // Filter out legacy items without a valid variantId so checkout always has variant data
    return parsed.filter(
      (item: any) =>
        item &&
        item.product?.id &&
        item.variant?.id &&
        typeof item.variant?.weightGram === 'number' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0,
    ).map((item: CartItem) => ({
      ...item,
      key: makeItemKey(item.product.id, item.variant.id),
    }))
  } catch {
    return []
  }
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart)

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // ignore storage quota errors
    }
  }, [items])

  const addItem = useCallback(
    (product: Product, variant: ProductVariant, quantity = 1) => {
      if (quantity <= 0 || !variant.isActive || variant.stock <= 0) return
      const key = makeItemKey(product.id, variant.id)
      setItems((prev) => {
        const idx = prev.findIndex((i) => i.key === key)
        if (idx === -1) {
          return [
            ...prev,
            {
              key,
              product,
              variant,
              quantity: Math.min(quantity, variant.stock),
            },
          ]
        }
        const next = [...prev]
        const updatedQty = Math.min(
          next[idx].quantity + quantity,
          variant.stock,
        )
        next[idx] = { key, product, variant, quantity: updatedQty }
        return next
      })
    },
    [],
  )

  const updateQuantity = useCallback((itemKey: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((i) => i.key !== itemKey)
      }
      return prev.map((i) => {
        if (i.key !== itemKey) return i
        const clamped = Math.min(quantity, i.variant.stock)
        return { ...i, quantity: clamped }
      })
    })
  }, [])

  const removeItem = useCallback((itemKey: string) => {
    setItems((prev) => prev.filter((i) => i.key !== itemKey))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  )

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.variant.price * item.quantity, 0),
    [items],
  )

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, totalItems, subtotal, addItem, updateQuantity, removeItem, clearCart],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart harus digunakan di dalam CartProvider')
  }
  return ctx
}
