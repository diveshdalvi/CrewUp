import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import useAuth from "./auth/useAuth";
import Spinner from "./components/Spinner";
import { roleHome } from "./auth/paths";

const VolunteerLayout = lazy(() => import("./layouts/VolunteerLayout"));
const OrganizerLayout = lazy(() => import("./layouts/OrganizerLayout"));
const PublicLayout = lazy(() => import("./layouts/PublicLayout"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const EventsPage = lazy(() => import("./pages/volunteer/EventsPage"));
const EventDetailPage = lazy(() => import("./pages/volunteer/EventDetailPage"));
const MyApplicationsPage = lazy(
  () => import("./pages/volunteer/MyApplicationsPage"),
);
const ScorePage = lazy(() => import("./pages/volunteer/ScorePage"));
const IdCardPage = lazy(() => import("./pages/volunteer/IdCardPage"));
const SettingsPage = lazy(() => import("./pages/volunteer/SettingsPage"));
const OrganizerEventsPage = lazy(
  () => import("./pages/organizer/OrganizerEventsPage"),
);
const CreateEventPage = lazy(() => import("./pages/organizer/CreateEventPage"));
const ApplicantsPage = lazy(() => import("./pages/organizer/ApplicantsPage"));
const CheckInPage = lazy(() => import("./pages/organizer/CheckInPage"));
const OrganizerOverviewPage = lazy(
  () => import("./pages/organizer/OverviewPage"),
);
const OrganizerSettingsPage = lazy(
  () => import("./pages/organizer/OrganizerSettingsPage"),
);
const CheckInEventsPage = lazy(
  () => import("./pages/organizer/CheckInEventsPage"),
);
const LandingPage = lazy(() => import("./pages/LandingPage"));
const LegalPage = lazy(() => import("./pages/LegalPage"));
const OnboardingPage = lazy(() => import("./pages/OnboardingPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const ForgotPasswordPage = lazy(() => import("./pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const FaqPage = lazy(() => import("./pages/FaqPage"));
const HowItWorksPage = lazy(() => import("./pages/HowItWorksPage"));
const ForOrganizersPage = lazy(() => import("./pages/ForOrganizersPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const ErrorPage = lazy(() => import("./pages/ErrorPage"));

function LegacyProfileRedirect() {
  const { user } = useAuth();
  return user?.role === "organizer" ? (
    <ProfilePage />
  ) : (
    <Navigate to="/app/profile" replace />
  );
}

export function ProtectedRoute({ roles, children }) {
  const { user, status } = useAuth();
  if (status === "loading") return <Spinner label="Restoring your session" />;
  if (!user) return <Navigate to="/login" replace />;
  if (
    !user.onboardingCompleted &&
    !["/onboarding", "/profile"].includes(window.location.pathname)
  )
    return <Navigate to="/onboarding" replace />;
  if (roles && !roles.includes(user.role))
    return <Navigate to={roleHome(user.role)} replace />;
  return children;
}

function SignedInHome() {
  const { user, status } = useAuth();
  if (status === "loading") return <Spinner label="Restoring your session" />;
  return user ? (
    <Navigate
      to={user.onboardingCompleted ? roleHome(user.role) : "/onboarding"}
      replace
    />
  ) : (
    <LandingPage />
  );
}

export default function App() {
  return (
    <Suspense fallback={<Spinner label="Loading page" />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<SignedInHome />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:eventId" element={<EventDetailPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/for-organizers" element={<ForOrganizersPage />} />
          <Route path="/error" element={<ErrorPage />} />
          <Route path="/terms" element={<LegalPage type="terms" />} />
          <Route path="/privacy" element={<LegalPage type="privacy" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <OnboardingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <LegacyProfileRedirect />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        <Route
          element={
            <ProtectedRoute roles={["volunteer"]}>
              <VolunteerLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/app/events" element={<EventsPage />} />
          <Route path="/app/my-events" element={<MyApplicationsPage />} />
          <Route
            path="/app/my-events/:applicationId/card"
            element={<IdCardPage />}
          />
          <Route path="/app/score" element={<ScorePage />} />
          <Route path="/app/profile" element={<ProfilePage />} />
          <Route path="/app/settings" element={<SettingsPage />} />
          <Route
            path="/my-applications"
            element={<Navigate to="/app/my-events" replace />}
          />
          <Route path="/score" element={<Navigate to="/app/score" replace />} />
        </Route>
        <Route
          element={
            <ProtectedRoute roles={["organizer"]}>
              <OrganizerLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/org" element={<OrganizerOverviewPage />} />
          <Route path="/org/events" element={<OrganizerEventsPage />} />
          <Route path="/org/events/new" element={<CreateEventPage />} />
          <Route path="/org/check-in" element={<CheckInEventsPage />} />
          <Route
            path="/org/events/:eventId/edit"
            element={<CreateEventPage />}
          />
          <Route
            path="/org/events/:eventId/applicants"
            element={<ApplicantsPage />}
          />
          <Route
            path="/org/events/:eventId/check-in"
            element={<CheckInPage />}
          />
          <Route path="/org/settings" element={<OrganizerSettingsPage />} />
          <Route path="/organizer/events" element={<OrganizerEventsPage />} />
          <Route path="/organizer/events/new" element={<CreateEventPage />} />
          <Route
            path="/organizer/events/:eventId/applicants"
            element={<ApplicantsPage />}
          />
          <Route
            path="/organizer/events/:eventId/check-in"
            element={<CheckInPage />}
          />
        </Route>
      </Routes>
    </Suspense>
  );
}
