import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { HomePage } from './pages/Home/HomePage';
import { NotFoundPage } from './pages/NotFound/NotFoundPage';
import { BrandLoader } from './components/shared/BrandLoader';

// Resilient lazy loader: automatically reloads once when a new GitHub Pages deployment invalidates old chunk hashes
function lazyPage(importer, exportName) {
  return lazy(async () => {
    const storageKey = `eic_chunk_retry:${window.location.pathname}`;
    try {
      const mod = await importer();
      sessionStorage.removeItem(storageKey);
      return { default: exportName ? mod[exportName] : mod.default };
    } catch (error) {
      const msg = String(error?.message || '');
      const isChunkLoadError =
        msg.includes('Failed to fetch dynamically imported module') ||
        msg.includes('Importing a module script failed') ||
        msg.includes('error loading dynamically imported module');

      if (isChunkLoadError && !sessionStorage.getItem(storageKey)) {
        sessionStorage.setItem(storageKey, '1');
        window.location.reload();
        return new Promise(() => {});
      }
      throw error;
    }
  });
}

const GeneralDiscussionPage = lazyPage(
  () => import('./pages/GeneralDiscussion/GeneralDiscussionPage'),
  'GeneralDiscussionPage'
);
const VolunteerTeamsPage = lazyPage(
  () => import('./pages/VolunteerTeams/VolunteerTeamsPage'),
  'VolunteerTeamsPage'
);
const CareersPage = lazyPage(() => import('./pages/Careers/CareersPage'), 'CareersPage');
const DevelopmentPage = lazyPage(
  () => import('./pages/Development/DevelopmentPage'),
  'DevelopmentPage'
);
const InsuranceDiscussionPage = lazyPage(
  () => import('./pages/InsuranceDiscussion/InsuranceDiscussionPage'),
  'InsuranceDiscussionPage'
);
const EventsPage = lazyPage(() => import('./pages/Events/EventsPage'), 'EventsPage');
const MembersDirectoryPage = lazyPage(
  () => import('./pages/Profiles/MembersDirectoryPage'),
  'MembersDirectoryPage'
);
const PublicProfilePage = lazyPage(
  () => import('./pages/Profiles/PublicProfilePage'),
  'PublicProfilePage'
);
const EditProfilePage = lazyPage(
  () => import('./pages/Profiles/EditProfilePage'),
  'EditProfilePage'
);
const PostDetailPage = lazyPage(
  () => import('./pages/Community/PostDetailPage'),
  'PostDetailPage'
);
const ModerationPage = lazyPage(
  () => import('./pages/Community/ModerationPage'),
  'ModerationPage'
);
const NotificationsPage = lazyPage(
  () => import('./pages/Notifications/NotificationsPage'),
  'NotificationsPage'
);
const AdminDashboardPage = lazyPage(
  () => import('./pages/Admin/AdminDashboardPage'),
  'AdminDashboardPage'
);
const LoginPage = lazyPage(
  () => import('./features/authentication/LoginPage'),
  'LoginPage'
);
const RegisterPage = lazyPage(
  () => import('./features/authentication/RegisterPage'),
  'RegisterPage'
);
const VerifyEmailPage = lazyPage(
  () => import('./features/authentication/VerifyEmailPage'),
  'VerifyEmailPage'
);
const ForgotPasswordPage = lazyPage(
  () => import('./features/authentication/ForgotPasswordPage'),
  'ForgotPasswordPage'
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
