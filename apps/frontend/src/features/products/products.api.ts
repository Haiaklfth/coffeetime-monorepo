import { apiClient } from '../../lib/apiClient'
import type {
  ApiResponse,
  Product,
  ProductReview,
  ProductReviewsResponse,
} from '../../types'

export interface CreateReviewPayload {
  rating: number
  comment?: string
  orderId?: string
}

export interface CreateReviewResult {
  review: ProductReview
  averageRating: number | null
  reviewCount: number
}

export const productsApi = {
  async getCatalog(): Promise<Product[]> {
    const res = await apiClient.get<ApiResponse<Product[]>>('/products')
    return res.data.data
  },

  async getById(id: string): Promise<Product> {
    const res = await apiClient.get<ApiResponse<Product>>(`/products/${id}`)
    return res.data.data
  },

  async getReviews(productId: string): Promise<ProductReviewsResponse> {
    const res = await apiClient.get<ApiResponse<ProductReviewsResponse>>(
      `/products/${productId}/reviews`,
    )
    return res.data.data
  },

  async createReview(
    productId: string,
    payload: CreateReviewPayload,
  ): Promise<CreateReviewResult> {
    const res = await apiClient.post<ApiResponse<CreateReviewResult>>(
      `/products/${productId}/reviews`,
      payload,
    )
    return res.data.data
  },
}
