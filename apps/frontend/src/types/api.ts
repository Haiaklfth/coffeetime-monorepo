export type Role = 'CUSTOMER' | 'ADMIN'

export const ALLOWED_WEIGHT_GRAMS = [200, 500, 1000] as const
export type AllowedWeightGram = (typeof ALLOWED_WEIGHT_GRAMS)[number]

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'PROCESSING'
  | 'READY_TO_SHIP'
  | 'SHIPPING'
  | 'COMPLETED'
  | 'CANCELLED'

export type PaymentMethod = 'GATEWAY' | 'MANUAL_TRANSFER'

export type PaymentStatus =
  | 'PENDING'
  | 'WAITING_VERIFICATION'
  | 'VERIFIED'
  | 'REJECTED'

export interface User {
  id: string
  name: string
  email: string
  phone?: string | null
  role: Role
  createdAt: string
  updatedAt: string
}

export interface ProductVariant {
  id: string
  productId: string
  weightGram: number
  price: number
  stock: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ProductReview {
  id: string
  productId: string
  userId: string
  orderId: string
  rating: number
  comment?: string | null
  createdAt: string
  updatedAt: string
  user: {
    id: string
    name: string
  }
}

export interface ProductReviewsResponse {
  reviews: ProductReview[]
  averageRating: number | null
  reviewCount: number
  canReview: boolean
  eligibleOrderId: string | null
  hasReviewed: boolean
}

export interface Product {
  id: string
  name: string
  description?: string | null
  price: number
  imageUrl?: string | null
  stock: number
  isActive: boolean
  archivedAt?: string | null
  createdAt: string
  updatedAt: string
  variants?: ProductVariant[]
  averageRating?: number | null
  reviewCount?: number
}

export interface OrderItem {
  id: string
  orderId: string
  productId: string
  variantId?: string | null
  weightGram?: number | null
  quantity: number
  unitPrice: number
  subtotal: number
  product?: Product
  variant?: ProductVariant | null
}

export interface Payment {
  id: string
  orderId: string
  method: PaymentMethod
  status: PaymentStatus
  amount: number
  gatewayUrl?: string | null
  gatewayRef?: string | null
  proofImageUrl?: string | null
  rejectionReason?: string | null
  verifiedAt?: string | null
  createdAt: string
  updatedAt: string
}

export interface Shipment {
  id: string
  orderId: string
  courierName: string
  courierPhone?: string | null
  notes?: string | null
  shippedAt: string
  deliveredAt?: string | null
}

export interface OrderStatusHistory {
  id: string
  orderId: string
  status: OrderStatus
  notes?: string | null
  createdAt: string
}

export type ShippingOptionCode =
  | 'JNE_EXPRESS'
  | 'JNE_REGULAR'
  | 'SICEPAT_REGULAR'

export interface ShippingOption {
  code: ShippingOptionCode
  courier: string
  service: string
  label: string
  estimatedDays: string
  cost: number
}

export interface Order {
  id: string
  orderNumber: string
  userId: string
  totalAmount: number
  shippingCost: number
  shippingCourier?: string | null
  shippingService?: string | null
  recipientName?: string | null
  recipientPhone?: string | null
  shippingAddress: string
  notes?: string | null
  status: OrderStatus
  createdAt: string
  updatedAt: string
  user?: Pick<User, 'id' | 'name' | 'email' | 'phone'>
  items?: OrderItem[]
  payment?: Payment | null
  shipment?: Shipment | null
  statusHistories?: OrderStatusHistory[]
}

export interface CustomerSummary {
  id: string
  name: string
  email: string
  phone?: string | null
  orderCount: number
  totalSpent: number
  createdAt: string
}

export interface CustomersListResponse {
  customers: CustomerSummary[]
  stats: {
    totalCustomers: number
    newLast7Days: number
    activeCustomers: number
  }
}

export interface StoreSetting {
  id: string
  storeName: string
  storeEmail?: string | null
  storePhone?: string | null
  storeAddress?: string | null
  notifyNewOrder: boolean
  notifyLowStock: boolean
  notifyWeeklyReport: boolean
  updatedAt: string
}

export interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

export interface ApiErrorResponse {
  success: false
  message: string
}
