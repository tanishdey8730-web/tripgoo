import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { useEffect } from 'react'
import i18n from './i18n/index.js'
import { normalizeLang, SUPPORTED_LANGS } from './i18n/languages.js'
import { ProtectedRoute } from './components/ProtectedRoute.jsx'
import { Navbar } from './components/Navbar.jsx'
import { SeoHreflang } from './components/SeoHreflang.jsx'
import { HomePage } from './pages/HomePage.jsx'
import { LoginPage } from './pages/LoginPage.jsx'
import { RegisterPage } from './pages/RegisterPage.jsx'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage.jsx'
import { ResetPasswordPage } from './pages/ResetPasswordPage.jsx'
import { VerifyEmailPage } from './pages/VerifyEmailPage.jsx'
import { ProfilePage } from './pages/ProfilePage.jsx'
import { AdminPage } from './pages/AdminPage.jsx'
import { HotelsPage } from './pages/HotelsPage.jsx'
import { HotelDetailsPage } from './pages/HotelDetailsPage.jsx'
import { BookingDashboardPage } from './pages/BookingDashboardPage.jsx'
import { BookingDetailsPage } from './pages/BookingDetailsPage.jsx'
import { AdminBookingsPage } from './pages/AdminBookingsPage.jsx'
import { AdminReviewsPage } from './pages/AdminReviewsPage.jsx'
import { AdminLayout } from './admin/AdminLayout.jsx'
import { AdminHotelsPage } from './admin/pages/AdminHotelsPage.jsx'
import { AdminUsersPage } from './admin/pages/AdminUsersPage.jsx'
import { AdminFlightsPage } from './admin/pages/AdminFlightsPage.jsx'
import { AdminTripsPage } from './admin/pages/AdminTripsPage.jsx'
import { AdminReportsPage } from './admin/pages/AdminReportsPage.jsx'
import { AdminVirtualToursPage } from './admin/pages/AdminVirtualToursPage.jsx'
import { AdminReelsPage } from './admin/pages/AdminReelsPage.jsx'
import { AIPlannerPage } from './pages/AIPlannerPage.jsx'
import { AIAssistantPage } from './pages/AIAssistantPage.jsx'
import { VirtualToursPage } from './pages/VirtualToursPage.jsx'
import { VirtualTourViewerPage } from './pages/VirtualTourViewerPage.jsx'
import { TravelReelsPage } from './pages/TravelReelsPage.jsx'
import { DashboardLayout } from './dashboard/DashboardLayout.jsx'
import { DashboardOverviewPage } from './dashboard/pages/DashboardOverviewPage.jsx'
import { DashboardProfilePage } from './dashboard/pages/DashboardProfilePage.jsx'
import { DashboardBookingsPage } from './dashboard/pages/DashboardBookingsPage.jsx'
import { DashboardFavoritesPage } from './dashboard/pages/DashboardFavoritesPage.jsx'
import { DashboardPaymentsPage } from './dashboard/pages/DashboardPaymentsPage.jsx'
import { DashboardNotificationsPage } from './dashboard/pages/DashboardNotificationsPage.jsx'
import { DashboardSettingsPage } from './dashboard/pages/DashboardSettingsPage.jsx'
import { DashboardItinerariesPage } from './dashboard/pages/DashboardItinerariesPage.jsx'

function LocalizedShell() {
  const { lng } = useParams()
  const lang = normalizeLang(lng)

  useEffect(() => {
    if (!SUPPORTED_LANGS.includes(lang)) return
    if (i18n.language !== lang) i18n.changeLanguage(lang)
  }, [lang])

  return (
    <div className="app-shell">
      <Navbar />
      <SeoHreflang />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="hotels" element={<HotelsPage />} />
        <Route path="hotels/:hotelId" element={<HotelDetailsPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        <Route path="verify-email" element={<VerifyEmailPage />} />
        <Route
          path="planner"
          element={
            <ProtectedRoute>
              <AIPlannerPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="assistant"
          element={
            <ProtectedRoute>
              <AIAssistantPage />
            </ProtectedRoute>
          }
        />
        <Route path="tours" element={<VirtualToursPage />} />
        <Route path="tours/:tourId" element={<VirtualTourViewerPage />} />
        <Route path="reels" element={<TravelReelsPage />} />
        <Route
          path="bookings"
          element={
            <ProtectedRoute>
              <BookingDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="bookings/:bookingId"
          element={
            <ProtectedRoute>
              <BookingDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardOverviewPage />} />
          <Route path="profile" element={<DashboardProfilePage />} />
          <Route path="bookings" element={<DashboardBookingsPage />} />
          <Route path="favorites" element={<DashboardFavoritesPage />} />
          <Route path="payments" element={<DashboardPaymentsPage />} />
          <Route path="notifications" element={<DashboardNotificationsPage />} />
          <Route path="settings" element={<DashboardSettingsPage />} />
          <Route path="itineraries" element={<DashboardItinerariesPage />} />
        </Route>
        <Route
          path="admin"
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminPage />} />
          <Route path="hotels" element={<AdminHotelsPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="bookings" element={<AdminBookingsPage />} />
          <Route path="reviews" element={<AdminReviewsPage />} />
          <Route path="flights" element={<AdminFlightsPage />} />
          <Route path="trips" element={<AdminTripsPage />} />
          <Route path="virtual-tours" element={<AdminVirtualToursPage />} />
          <Route path="reels" element={<AdminReelsPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
        </Route>
        {/* legacy standalone admin routes removed; use nested /admin/* */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

function RedirectToLocale() {
  const location = useLocation()
  const lang = normalizeLang(i18n.language)
  const next = `/${lang}${location.pathname}${location.search}${location.hash}`
  return <Navigate to={next} replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/:lng/*" element={<LocalizedShell />} />
      <Route path="/*" element={<RedirectToLocale />} />
    </Routes>
  )
}
