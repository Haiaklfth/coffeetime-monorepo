import { apiClient } from '../../lib/apiClient'
import type { ApiResponse, User } from '../../types'

export interface AuthResult {
  user: User
  token: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  phone?: string
}

export interface ResetPasswordPayload {
  email: string
  token: string
  newPassword: string
}

export const authApi = {
  async login(email: string, password: string): Promise<AuthResult> {
    const res = await apiClient.post<ApiResponse<AuthResult>>('/auth/login', {
      email,
      password,
    })
    return res.data.data
  },

  async register(payload: RegisterPayload): Promise<AuthResult> {
    const res = await apiClient.post<ApiResponse<AuthResult>>(
      '/auth/register',
      payload,
    )
    return res.data.data
  },

  async forgotPassword(email: string): Promise<{ resetToken: string }> {
    const res = await apiClient.post<ApiResponse<{ resetToken: string }>>(
      '/auth/forgot-password',
      { email },
    )
    return res.data.data
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<void> {
    await apiClient.post<ApiResponse<null>>('/auth/reset-password', payload)
  },
}
