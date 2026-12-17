import { Navigate, Route, Routes } from 'react-router-dom'
import useAuth from './auth/useAuth'
import Spinner from './components/Spinner'
import AuthPage from './pages/AuthPage'
import { roleHome } from './auth/paths'
import VolunteerLayout from './layouts/VolunteerLayout'
import EventsPage from './pages/volunteer/EventsPage'
import EventDetailPage from './pages/volunteer/EventDetailPage'
import MyApplicationsPage from './pages/volunteer/MyApplicationsPage'
import ScorePage from './pages/volunteer/ScorePage'
import OrganizerLayout from './layouts/OrganizerLayout'
import OrganizerEventsPage from './pages/organizer/OrganizerEventsPage'
import CreateEventPage from './pages/organizer/CreateEventPage'
import ApplicantsPage from './pages/organizer/ApplicantsPage'
import CheckInPage from './pages/organizer/CheckInPage'
import LandingPage from './pages/LandingPage'
import LegalPage from './pages/LegalPage'
import OnboardingPage from './pages/OnboardingPage'
import ProfilePage from './pages/ProfilePage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'

export function ProtectedRoute({ roles, children }) {
  const { user, status } = useAuth()
  if (status === 'loading') return <Spinner label="Restoring your session" />
  if (!user) return <Navigate to="/login" replace />
  if (!user.onboardingCompleted && !['/onboarding', '/profile'].includes(window.location.pathname)) return <Navigate to="/onboarding" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to={roleHome(user.role)} replace />
  return children
}

function SignedInHome() {
  const { user, status } = useAuth()
  if (status === 'loading') return <Spinner label="Restoring your session" />
  return user ? <Navigate to={user.onboardingCompleted ? roleHome(user.role) : '/onboarding'} replace /> : <LandingPage />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<SignedInHome />} />
      <Route path="/terms" element={<LegalPage type="terms" />} />
      <Route path="/privacy" element={<LegalPage type="privacy" />} />
      <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route element={<ProtectedRoute roles={['volunteer']}><VolunteerLayout /></ProtectedRoute>}>
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:eventId" element={<EventDetailPage />} />
        <Route path="/my-applications" element={<MyApplicationsPage />} />
        <Route path="/score" element={<ScorePage />} />
      </Route>
      <Route element={<ProtectedRoute roles={['organizer']}><OrganizerLayout /></ProtectedRoute>}>
        <Route path="/organizer/events" element={<OrganizerEventsPage />} />
        <Route path="/organizer/events/new" element={<CreateEventPage />} />
        <Route path="/organizer/events/:eventId/applicants" element={<ApplicantsPage />} />
        <Route path="/organizer/events/:eventId/check-in" element={<CheckInPage />} />
      </Route>
      <Route path="*" element={<SignedInHome />} />
    </Routes>
  )
}
