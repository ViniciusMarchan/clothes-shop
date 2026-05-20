import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../store/auth.store'
import { Header } from '../components/layout/Header'
import { Footer } from '../components/layout/Footer'
import { AdminLayout } from '../components/layout/AdminLayout'

// Lazy loading obrigatório em todas as rotas
const HomePage = lazy(() => import('../pages/public/HomePage'))
const CatalogPage = lazy(() => import('../pages/public/CatalogPage'))
const ProductDetailPage = lazy(() => import('../pages/public/ProductDetailPage'))
const CartPage = lazy(() => import('../pages/public/CartPage'))
const CheckoutPage = lazy(() => import('../pages/public/CheckoutPage'))
const AccountPage = lazy(() => import('../pages/public/AccountPage'))
const OrderConfirmationPage = lazy(() => import('../pages/public/OrderConfirmationPage'))
const TrackingPage = lazy(() => import('../pages/public/TrackingPage'))

const LoginPage = lazy(() => import('../pages/admin/LoginPage'))
const DashboardPage = lazy(() => import('../pages/admin/DashboardPage'))
const OrdersPage = lazy(() => import('../pages/admin/OrdersPage'))
const ProductsPage = lazy(() => import('../pages/admin/ProductsPage'))
const DropshippingPage = lazy(() => import('../pages/admin/DropshippingPage'))
const AdsPage = lazy(() => import('../pages/admin/AdsPage'))
const ConfigPage = lazy(() => import('../pages/admin/ConfigPage'))

// Skeleton genérico de carregamento
function PageSkeleton() {
  return (
    <div className="animate-pulse p-8">
      <div className="h-8 bg-slate-200 rounded-card w-1/3 mb-4" />
      <div className="h-4 bg-slate-200 rounded w-2/3" />
    </div>
  )
}

// Layout público com header e footer
function PublicLayout() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex-1">
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </div>
      <Footer />
    </div>
  )
}

// Guard para rotas protegidas (admin)
function AdminGuard() {
  const { isAuthenticated, user } = useAuthStore()

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return <Navigate to="/admin/login" replace />
  }

  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdminLayout />
    </Suspense>
  )
}

function AdminLoginRoute() {
  const { isAuthenticated, user } = useAuthStore()

  if (isAuthenticated && user?.role === 'ADMIN') {
    return <Navigate to="/admin" replace />
  }

  return (
    <Suspense fallback={<PageSkeleton />}>
      <LoginPage />
    </Suspense>
  )
}

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/produtos', element: <CatalogPage /> },
      { path: '/produtos/:slug', element: <ProductDetailPage /> },
      { path: '/carrinho', element: <CartPage /> },
      { path: '/checkout', element: <CheckoutPage /> },
      { path: '/conta', element: <AccountPage /> },
      { path: '/pedido/:id', element: <OrderConfirmationPage /> },
      { path: '/rastrear', element: <TrackingPage /> },
      { path: '/rastrear/:codigo', element: <TrackingPage /> },
    ],
  },
  {
    path: '/admin/*',
    element: <Navigate to="/" replace />,
  },
])
