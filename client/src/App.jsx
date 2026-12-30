import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LoadingSpinner } from './components/LoadingSpinner';

// ── Eagerly loaded auth/admin pages ──────────────────────────────────────────
import { LoginPage }            from './pages/LoginPage';
import { ChangePasswordPage }   from './pages/ChangePasswordPage';
import { AdminDashboardPage }   from './pages/AdminDashboardPage';
import { AdminCompanyEditPage } from './pages/AdminCompanyEditPage';
import { AdminAnalyticsPage }   from './pages/AdminAnalyticsPage';

// ── Telemetry & Analytics ───────────────────────────────────────────────────
import { VisitorTracker }       from './components/VisitorTracker';

// ── Lazily loaded student pages ───────────────────────────────────────────────
const PracticePage         = lazy(() => import('./pages/PracticePage').then(m => ({ default: m.PracticePage })));
const DSAPracticePage      = lazy(() => import('./pages/DSAPracticePage').then(m => ({ default: m.DSAPracticePage })));
const SQLPracticePage      = lazy(() => import('./pages/SQLPracticePage').then(m => ({ default: m.SQLPracticePage })));
const CodingWorkspacePage  = lazy(() => import('./pages/CodingWorkspacePage').then(m => ({ default: m.CodingWorkspacePage })));
const CompaniesPage        = lazy(() => import('./pages/CompaniesPage').then(m => ({ default: m.CompaniesPage })));
const CompanyDetailPage    = lazy(() => import('./pages/CompanyDetailPage').then(m => ({ default: m.CompanyDetailPage })));
const LearningMaterialPage = lazy(() => import('./pages/LearningMaterialPage').then(m => ({ default: m.LearningMaterialPage })));
const AlumniPage           = lazy(() => import('./pages/AlumniPage').then(m => ({ default: m.AlumniPage })));
const HomePage             = lazy(() => import('./pages/HomePage').then(m => ({ default: m.HomePage })));
const NotFoundPage         = lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

// ── Page loading fallback ─────────────────────────────────────────────────────
const PageFallback = () => (
  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
    <LoadingSpinner message="Loading..." />
  </div>
);

// ── Protected admin route ─────────────────────────────────────────────────────
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageFallback />;
  if (!isAuthenticated) return <Navigate to="/" state={{ from: location }} replace />;
  if (!isAdmin) return <Navigate to="/home" replace />;
  return children;
};

// ── Protected authenticated user route (Admin or Normal User) ─────────────────
const AuthenticatedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageFallback />;
  if (!isAuthenticated) return <Navigate to="/" state={{ from: location }} replace />;
  return children;
};

// ── Legacy coding-practice slug redirect ──────────────────────────────────────
const LegacySlugRedirect = () => {
  const { slug } = useParams();
  return <Navigate to={`/practice/${slug}`} replace />;
};

// ── App shell ─────────────────────────────────────────────────────────────────
const AppShell = () => {
  const location = useLocation();
  const { isAuthenticated, isAdmin, mustChangePassword, loading } = useAuth();
  const isAdminRoute = location.pathname.startsWith('/admin');

  if (
    !loading &&
    isAuthenticated &&
    mustChangePassword &&
    location.pathname !== '/change-password'
  ) {
    return <Navigate to="/change-password" replace />;
  }

  // Admin Console Routes
  if (isAdminRoute) {
    return (
      <div style={{ minHeight: '100vh', background: '#f9fafb' }} className="page-fade-in" key={location.pathname}>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/admin/login"               element={<Navigate to="/" replace />} />
            <Route path="/admin/dashboard"           element={<ProtectedRoute><AdminDashboardPage /></ProtectedRoute>} />
            <Route path="/admin/analytics"           element={<ProtectedRoute><AdminAnalyticsPage /></ProtectedRoute>} />
            <Route path="/admin/companies/new"       element={<ProtectedRoute><AdminCompanyEditPage /></ProtectedRoute>} />
            <Route path="/admin/companies/:id/edit"  element={<ProtectedRoute><AdminCompanyEditPage /></ProtectedRoute>} />
            <Route path="*"                          element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>
    );
  }

  // Unauthenticated Root / Login View (no internal Navbar/Footer exposed)
  if (!loading && !isAuthenticated) {
    return (
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/" state={{ from: location }} replace />} />
        </Routes>
      </Suspense>
    );
  }

  // Show loading spinner while verifying stored token on refresh
  if (loading) {
    return <PageFallback />;
  }

  // Authenticated Application Shell
  return (
    <div className="app-layout">
      <VisitorTracker />
      <Navbar />
      <main style={{ flex: 1 }} className="page-fade-in" key={location.pathname}>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            {/* ── Root redirects to authenticated home/dashboard ── */}
            <Route
              path="/"
              element={<Navigate to={isAdmin ? '/admin/dashboard' : '/home'} replace />}
            />
            <Route
              path="/login"
              element={<Navigate to={isAdmin ? '/admin/dashboard' : '/home'} replace />}
            />

            {/* ── Change Password ── */}
            <Route
              path="/change-password"
              element={<AuthenticatedRoute><ChangePasswordPage /></AuthenticatedRoute>}
            />

            {/* ── Authenticated Home ── */}
            <Route
              path="/home"
              element={<AuthenticatedRoute><HomePage /></AuthenticatedRoute>}
            />

            {/* ── Practice Hub ── */}
            <Route path="/practice"       element={<AuthenticatedRoute><PracticePage /></AuthenticatedRoute>} />
            <Route path="/practice/dsa"   element={<AuthenticatedRoute><DSAPracticePage /></AuthenticatedRoute>} />
            <Route path="/practice/sql"   element={<AuthenticatedRoute><SQLPracticePage /></AuthenticatedRoute>} />
            <Route path="/practice/:slug" element={<AuthenticatedRoute><CodingWorkspacePage /></AuthenticatedRoute>} />

            {/* ── Legacy redirects ── */}
            <Route path="/coding-practice"        element={<Navigate to="/practice" replace />} />
            <Route path="/coding-practice/:slug"  element={<LegacySlugRedirect />} />
            <Route path="/sql-practice"           element={<Navigate to="/practice/sql" replace />} />
            <Route path="/sql-practice/:slug"     element={<LegacySlugRedirect />} />

            {/* ── Explore ── */}
            <Route path="/companies"             element={<AuthenticatedRoute><CompaniesPage /></AuthenticatedRoute>} />
            <Route path="/companies/:id"         element={<AuthenticatedRoute><CompanyDetailPage /></AuthenticatedRoute>} />
            <Route path="/learning-material"     element={<AuthenticatedRoute><LearningMaterialPage /></AuthenticatedRoute>} />
            <Route path="/alumni"                element={<AuthenticatedRoute><AlumniPage /></AuthenticatedRoute>} />

            {/* ── Removed features → redirect ── */}
            <Route path="/dashboard"     element={<Navigate to="/home" replace />} />
            <Route path="/question-bank" element={<Navigate to="/practice" replace />} />
            <Route path="/bookmarks"     element={<Navigate to="/home" replace />} />
            <Route path="/progress"      element={<Navigate to="/home" replace />} />
            <Route path="/study-plan"    element={<Navigate to="/home" replace />} />
            <Route path="/settings"      element={<Navigate to="/home" replace />} />

            {/* ── 404 ── */}
            <Route path="*"              element={<AuthenticatedRoute><NotFoundPage /></AuthenticatedRoute>} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};

// ── Root app ──────────────────────────────────────────────────────────────────
export const App = () => (
  <ThemeProvider>
    <ToastProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ToastProvider>
  </ThemeProvider>
);

export default App;
