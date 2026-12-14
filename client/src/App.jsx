import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext.jsx'
import ProtectedRoute from './auth/ProtectedRoute.jsx'
import { getRoleHomePath, pathAfterLogin } from './auth/roles.js'
import { useAuth } from './auth/useAuth.js'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import BookingPage from './pages/BookingPage.jsx'
import MyBookingsPage from './pages/MyBookingsPage.jsx'
import StaffPage from './pages/StaffPage.jsx'
import StudioPage from './pages/StudioPage.jsx'
import SuperadminPage from './pages/SuperadminPage.jsx'
import PaymentResultPage from './pages/PaymentResultPage.jsx'
import { SiteFooter, SiteHeader } from './components/SiteChrome.jsx'

function HomeRoute() {
  const { user } = useAuth()
  if (user && user.role !== 'customer') {
    return <Navigate to={getRoleHomePath(user.role)} replace />
  }
  return <HomePage />
}

function LoginRoute() {
  const { user } = useAuth()
  const location = useLocation()
  // Right after signing in this renders before LoginPage's own navigation lands (router updates
  // run as transitions), so it must send the user to the same place: the page they came from.
  if (user) return <Navigate to={pathAfterLogin(user, location.state?.from)} replace />
  return <LoginPage />
}

function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="site-main gs-stack" id="main-content">
        <h1>Không tìm thấy trang</h1>
        <p>Địa chỉ này không có trong GradStudio.</p>
        <Link className="gs-btn gs-btn--secondary" to="/">Quay lại trang chủ</Link>
      </main>
      <SiteFooter />
    </>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRoute />} />
      <Route path="/login" element={<LoginRoute />} />
      <Route path="/studio" element={(
        <ProtectedRoute allowedRoles={['admin']}>
          <StudioPage />
        </ProtectedRoute>
      )} />
      <Route path="/bookings" element={(
        <ProtectedRoute allowedRoles={['customer']}>
          <MyBookingsPage />
        </ProtectedRoute>
      )} />
      <Route path="/bookings/:id" element={(
        <ProtectedRoute allowedRoles={['customer']}>
          <BookingPage />
        </ProtectedRoute>
      )} />
      {/* VNPay return URL (VNP_RETURN_URL). A customer whose session ended while paying signs in
          and comes back here with the vnp_* parameters, so the payment is still confirmed. */}
      <Route path="/thanh-toan/ket-qua" element={(
        <ProtectedRoute allowedRoles={['customer']}>
          <PaymentResultPage />
        </ProtectedRoute>
      )} />
      <Route path="/staff" element={(
        <ProtectedRoute allowedRoles={['staff']}>
          <StaffPage />
        </ProtectedRoute>
      )} />
      <Route path="/superadmin" element={(
        <ProtectedRoute allowedRoles={['superadmin']}>
          <SuperadminPage />
        </ProtectedRoute>
      )} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
