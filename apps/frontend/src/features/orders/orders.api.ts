import { apiClient } from '../../lib/apiClient'
import type {
  ApiResponse,
  Order,
  Payment,
  PaymentMethod,
  ShippingOption,
  ShippingOptionCode,
} from '../../types'

export interface CreateOrderPayload {
  recipientName?: string
  recipientPhone?: string
  shippingAddress: string
  shippingOptionCode: ShippingOptionCode
  notes?: string
  paymentMethod: PaymentMethod
  items: Array<{
    productId: string
    variantId: string
    quantity: number
  }>
}

export const ordersApi = {
  async getShippingOptions(): Promise<ShippingOption[]> {
    const res = await apiClient.get<ApiResponse<ShippingOption[]>>(
      '/orders/shipping-options',
    )
    return res.data.data
  },

  async checkout(payload: CreateOrderPayload): Promise<Order> {
    const res = await apiClient.post<ApiResponse<Order>>('/orders', payload)
    return res.data.data
  },

  async getMyOrders(): Promise<Order[]> {
    const res = await apiClient.get<ApiResponse<Order[]>>('/orders/my')
    return res.data.data
  },

  async getById(id: string): Promise<Order> {
    const res = await apiClient.get<ApiResponse<Order>>(`/orders/${id}`)
    return res.data.data
  },

  async uploadPaymentProof(orderId: string, file: File): Promise<Payment> {
    const formData = new FormData()
    formData.append('proof', file)
    const res = await apiClient.post<ApiResponse<Payment>>(
      `/orders/${orderId}/payment`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    )
    return res.data.data
  },

  async confirmGatewayPayment(orderId: string): Promise<Payment> {
    const res = await apiClient.post<ApiResponse<Payment>>(
      `/payments/${orderId}/gateway-callback`,
    )
    return res.data.data
  },

  async completeOrder(orderId: string): Promise<Order> {
    const res = await apiClient.patch<ApiResponse<Order>>(
      `/orders/${orderId}/complete`,
    )
    return res.data.data
  },
}
