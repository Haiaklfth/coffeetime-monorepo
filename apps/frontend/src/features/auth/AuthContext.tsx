import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { authStorage } from '../../lib/authStorage'
import type { User } from '../../types'
import { authApi, type RegisterPayload } from './auth.api'

interface AuthContextValue {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isCustomer: boolean
  isAdmin: boolean
  login: (email: string, password: string) => Promise<User>
  register: (payload: RegisterPayload) => Promise<User>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => authStorage.getToken())
  const [user, setUser] = useState<User | null>(() => authStorage.getUser())

  const persistSession = useCallback((nextToken: string, nextUser: User) => {
    authStorage.setToken(nextToken)
    authStorage.setUser(nextUser)
    setToken(nextToken)
    setUser(nextUser)
  }, [])

  const login = useCallback(
    async (email: string, password: string): Promise<User> => {
      const result = await authApi.login(email, password)
      persistSession(result.token, result.user)
      return result.user
    },
    [persistSession],
  )

  const register = useCallback(
    async (payload: RegisterPayload): Promise<User> => {
      const result = await authApi.register(payload)
      persistSession(result.token, result.user)
      return result.user
    },
    [persistSession],
  )

  const logout = useCallback(() => {
    authStorage.clear()
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null)
      setUser(null)
    }
    window.addEventListener('coffeetime:unauthorized', handleUnauthorized)
    return () =>
      window.removeEventListener('coffeetime:unauthorized', handleUnauthorized)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isCustomer: user?.role === 'CUSTOMER',
      isAdmin: user?.role === 'ADMIN',
      login,
      register,
      logout,
    }),
    [token, user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider')
  }
  return ctx
}
