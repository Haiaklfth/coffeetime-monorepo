import { apiClient } from '../../lib/apiClient'
import type {
  ApiResponse,
  CustomersListResponse,
  Order,
  OrderStatus,
  Payment,
  Product,
  StoreSetting,
} from '../../types'

export interface ProductVariantPayload {
  weightGram: number
  price: number
  stock: number
  isActive: boolean
}

export interface ProductFormPayload {
  name: string
  description?: string
  price?: number
  imageUrl?: string
  stock?: number
  variants?: ProductVariantPayload[]
}

export interface ShipOrderPayload {
  courierName: string
  courierPhone?: string
  notes?: string
}

export const adminApi = {
  // Orders
  async getAllOrders(): Promise<Order[]> {
    const res = await apiClient.get<ApiResponse<Order[]>>('/orders')
    return res.data.data
  },

  async getOrderDetail(id: string): Promise<Order> {
    const res = await apiClient.get<ApiResponse<Order>>(`/orders/${id}`)
    return res.data.data
  },

  async updateOrderStatus(
    orderId: string,
    status: Extract<OrderStatus, 'PROCESSING' | 'READY_TO_SHIP' | 'CANCELLED'>,
    notes?: string,
  ): Promise<Order> {
    const res = await apiClient.patch<ApiResponse<Order>>(
      `/orders/${orderId}/status`,
      { status, notes },
    )
    return res.data.data
  },

  async shipOrder(orderId: string, payload: ShipOrderPayload): Promise<unknown> {
    const res = await apiClient.post<ApiResponse<unknown>>(
      `/orders/${orderId}/ship`,
      payload,
    )
    return res.data.data
  },

  // Payments
  async getPaymentProofBlob(paymentIdOrOrderId: string): Promise<Blob> {
    const res = await apiClient.get<Blob>(
      `/admin/payments/${paymentIdOrOrderId}/proof`,
      { responseType: 'blob' },
    )
    return res.data
  },

  async verifyManualPayment(
    orderId: string,
    action: 'APPROVE' | 'REJECT',
    rejectionReason?: string,
  ): Promise<Payment> {
    const res = await apiClient.patch<ApiResponse<Payment>>(
      `/payments/${orderId}/verify`,
      { action, rejectionReason },
    )
    return res.data.data
  },

  // Products
  async getAllProducts(): Promise<Product[]> {
    const res = await apiClient.get<ApiResponse<Product[]>>('/products/admin/all')
    return res.data.data
  },

  async createProduct(payload: ProductFormPayload): Promise<Product> {
    const res = await apiClient.post<ApiResponse<Product>>('/products', payload)
    return res.data.data
  },

  async updateProduct(
    productId: string,
    payload: Partial<ProductFormPayload>,
  ): Promise<Product> {
    const res = await apiClient.patch<ApiResponse<Product>>(
      `/products/${productId}`,
      payload,
    )
    return res.data.data
  },

  async archiveProduct(productId: string): Promise<Product> {
    const res = await apiClient.patch<ApiResponse<Product>>(
      `/products/${productId}/archive`,
    )
    return res.data.data
  },

  async restoreProduct(productId: string): Promise<Product> {
    const res = await apiClient.patch<ApiResponse<Product>>(
      `/products/${productId}/restore`,
    )
    return res.data.data
  },

  // Customers
  async getCustomers(search?: string): Promise<CustomersListResponse> {
    const res = await apiClient.get<ApiResponse<CustomersListResponse>>(
      '/admin/customers',
      {
        params: search?.trim() ? { search: search.trim() } : undefined,
      },
    )
    return res.data.data
  },

  // Settings
  async getSettings(): Promise<StoreSetting> {
    const res = await apiClient.get<ApiResponse<StoreSetting>>(
      '/admin/settings',
    )
    return res.data.data
  },

  async updateSettings(payload: {
    storeName?: string
    storeEmail?: string | null
    storePhone?: string | null
    storeAddress?: string | null
    notifyNewOrder?: boolean
    notifyLowStock?: boolean
    notifyWeeklyReport?: boolean
  }): Promise<StoreSetting> {
    const res = await apiClient.patch<ApiResponse<StoreSetting>>(
      '/admin/settings',
      payload,
    )
    return res.data.data
  },

  async changePassword(payload: {
    currentPassword: string
    newPassword: string
    confirmPassword: string
  }): Promise<void> {
    await apiClient.patch<ApiResponse<null>>(
      '/admin/settings/password',
      payload,
    )
  },
}
