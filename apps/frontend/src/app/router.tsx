import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AdminLayout } from '../components/layout/AdminLayout'
import { AuthLayout } from '../components/layout/AuthLayout'
import { CustomerLayout } from '../components/layout/CustomerLayout'
import { ProtectedRoute } from '../components/layout/ProtectedRoute'
import { AdminCustomersPage } from '../pages/admin/AdminCustomersPage'
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage'
import { AdminLoginPage } from '../pages/admin/AdminLoginPage'
import { AdminOrdersPage } from '../pages/admin/AdminOrdersPage'
import { AdminProductNewPage } from '../pages/admin/AdminProductNewPage'
import { AdminProductsPage } from '../pages/admin/AdminProductsPage'
import { AdminSettingsPage } from '../pages/admin/AdminSettingsPage'
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage'
import { LoginPage } from '../pages/auth/LoginPage'
import { RegisterPage } from '../pages/auth/RegisterPage'
import { AsalKopiPage } from '../pages/customer/AsalKopiPage'
import { CartPage } from '../pages/customer/CartPage'
import { CheckoutPage } from '../pages/customer/CheckoutPage'
import { HomePage } from '../pages/customer/HomePage'
import { OrderDetailPage } from '../pages/customer/OrderDetailPage'
import { OrdersPage } from '../pages/customer/OrdersPage'
import { ProductDetailPage } from '../pages/customer/ProductDetailPage'
import { ProductsPage } from '../pages/customer/ProductsPage'
import { TentangKamiPage } from '../pages/customer/TentangKamiPage'

export const router = createBrowserRouter([
  // Customer & Public Routes
  {
    element: <CustomerLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/products', element: <ProductsPage /> },
      { path: '/products/:id', element: <ProductDetailPage /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/asal-kopi', element: <AsalKopiPage /> },
      { path: '/tentang-kami', element: <TentangKamiPage /> },
      {
        path: '/search',
        element: <ProductsPage />,
      },
      // Protected Customer Routes
      {
        element: <ProtectedRoute allowedRoles={['CUSTOMER']} redirectTo="/login" />,
        children: [
          { path: '/checkout', element: <CheckoutPage /> },
          { path: '/orders', element: <OrdersPage /> },
          { path: '/orders/:id', element: <OrderDetailPage /> },
        ],
      },
    ],
  },

  // Auth Routes
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
    ],
  },

  // Admin Login (Standalone layout sesuai Figma 16 • Login Admin)
  { path: '/admin/login', element: <AdminLoginPage /> },

  // Protected Admin Routes
  {
    element: <ProtectedRoute allowedRoles={['ADMIN']} redirectTo="/admin/login" />,
    children: [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: 'orders', element: <AdminOrdersPage /> },
          { path: 'products', element: <AdminProductsPage /> },
          { path: 'products/new', element: <AdminProductNewPage /> },
          { path: 'customers', element: <AdminCustomersPage /> },
          { path: 'settings', element: <AdminSettingsPage /> },
        ],
      },
    ],
  },

  // Fallback
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])
