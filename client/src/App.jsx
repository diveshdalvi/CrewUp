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

export function ProtectedRoute({ roles, children }) {
  const { user, status } = useAuth()
  if (status === 'loading') return <Spinner label="Restoring your session" />
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to={roleHome(user.role)} replace />
  return children
}

function SignedInHome() {
  const { user, status } = useAuth()
  if (status === 'loading') return <Spinner label="Restoring your session" />
  return <Navigate to={user ? roleHome(user.role) : '/login'} replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<SignedInHome />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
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
