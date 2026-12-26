import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { HomePage } from './pages/Home/HomePage';
import { NotFoundPage } from './pages/NotFound/NotFoundPage';
import { BrandLoader } from './components/shared/BrandLoader';

// Lazy-loaded feature pages for fast initial load on mobile & GitHub Pages
const GeneralDiscussionPage = lazy(() =>
  import('./pages/GeneralDiscussion/GeneralDiscussionPage').then((m) => ({
    default: m.GeneralDiscussionPage,
  }))
);
const VolunteerTeamsPage = lazy(() =>
  import('./pages/VolunteerTeams/VolunteerTeamsPage').then((m) => ({
    default: m.VolunteerTeamsPage,
  }))
);
const CareersPage = lazy(() =>
  import('./pages/Careers/CareersPage').then((m) => ({ default: m.CareersPage }))
);
const DevelopmentPage = lazy(() =>
  import('./pages/Development/DevelopmentPage').then((m) => ({
    default: m.DevelopmentPage,
  }))
);
const InsuranceDiscussionPage = lazy(() =>
  import('./pages/InsuranceDiscussion/InsuranceDiscussionPage').then((m) => ({
    default: m.InsuranceDiscussionPage,
  }))
);
const EventsPage = lazy(() =>
  import('./pages/Events/EventsPage').then((m) => ({
    default: m.EventsPage,
  }))
);
const MembersDirectoryPage = lazy(() =>
  import('./pages/Profiles/MembersDirectoryPage').then((m) => ({
    default: m.MembersDirectoryPage,
  }))
);
const PublicProfilePage = lazy(() =>
  import('./pages/Profiles/PublicProfilePage').then((m) => ({
    default: m.PublicProfilePage,
  }))
);
const EditProfilePage = lazy(() =>
  import('./pages/Profiles/EditProfilePage').then((m) => ({
    default: m.EditProfilePage,
  }))
);
const PostDetailPage = lazy(() =>
  import('./pages/Community/PostDetailPage').then((m) => ({
    default: m.PostDetailPage,
  }))
);
const ModerationPage = lazy(() =>
  import('./pages/Community/ModerationPage').then((m) => ({
    default: m.ModerationPage,
  }))
);
const NotificationsPage = lazy(() =>
  import('./pages/Notifications/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/Admin/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);
const LoginPage = lazy(() =>
  import('./features/authentication/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./features/authentication/RegisterPage').then((m) => ({
    default: m.RegisterPage,
  }))
);
const VerifyEmailPage = lazy(() =>
  import('./features/authentication/VerifyEmailPage').then((m) => ({
    default: m.VerifyEmailPage,
  }))
);
const ForgotPasswordPage = lazy(() =>
  import('./features/authentication/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  }))
);

function RouteLoadingFallback() {
  return <BrandLoader />;
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />

          <Route
            path="general-discussion"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <GeneralDiscussionPage />
              </Suspense>
            }
          />
          <Route
            path="volunteer-teams"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <VolunteerTeamsPage />
              </Suspense>
            }
          />
          <Route
            path="careers"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <CareersPage />
              </Suspense>
            }
          />
          <Route
            path="development"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <DevelopmentPage />
              </Suspense>
            }
          />
          <Route
            path="insurance-discussion"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <InsuranceDiscussionPage />
              </Suspense>
            }
          />
          <Route
            path="events"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <EventsPage />
              </Suspense>
            }
          />
          <Route path="sixth-section" element={<Navigate to="/events" replace />} />

          {/* Phase 2: Member Profiles & Directory */}
          <Route
            path="members"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <MembersDirectoryPage />
              </Suspense>
            }
          />
          <Route
            path="members/:id"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <PublicProfilePage />
              </Suspense>
            }
          />
          <Route
            path="profile/edit"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <EditProfilePage />
              </Suspense>
            }
          />

          {/* Phase 3: Community Discussion Threads & Moderation */}
          <Route
            path="posts/:id"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <PostDetailPage />
              </Suspense>
            }
          />
          <Route
            path="moderation"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <ModerationPage />
              </Suspense>
            }
          />

          {/* Phase 5: Notifications & Administration */}
          <Route
            path="notifications"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <NotificationsPage />
              </Suspense>
            }
          />
          <Route
            path="admin"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <AdminDashboardPage />
              </Suspense>
            }
          />

          {/* Authentication Routes */}
          <Route
            path="login"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <LoginPage />
              </Suspense>
            }
          />
          <Route
            path="register"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <RegisterPage />
              </Suspense>
            }
          />
          <Route
            path="verify-email"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <VerifyEmailPage />
              </Suspense>
            }
          />
          <Route
            path="forgot-password"
            element={
              <Suspense fallback={<RouteLoadingFallback />}>
                <ForgotPasswordPage />
              </Suspense>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
