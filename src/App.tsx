import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Dashboard as FlyersDashboard } from './pages/flyers/Dashboard';

function lazyWithRetry<T extends React.ComponentType<any>>(
  importer: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    const reloadKey = 'era_lazy_import_reloaded';
    try {
      const mod = await importer();
      try {
        window.sessionStorage.removeItem(reloadKey);
      } catch {
        // Ignore restricted storage
      }
      return mod;
    } catch (err) {
      // Retry once after a brief delay in case the dev server is finishing dep optimization
      await new Promise((resolve) => setTimeout(resolve, 600));
      try {
        return await importer();
      } catch (retryErr) {
        // Browsers cache rejected ES module specifiers; perform one guarded reload to fetch fresh dep hashes
        try {
          const alreadyReloaded = window.sessionStorage.getItem(reloadKey);
          if (!alreadyReloaded) {
            window.sessionStorage.setItem(reloadKey, String(Date.now()));
            window.location.reload();
            return new Promise<never>(() => {});
          }
        } catch {
          // Ignore storage errors
        }
        throw retryErr;
      }
    }
  });
}

// Code-split routes with automatic retry to prevent dynamic module fetch errors
const AdminDashboard = lazyWithRetry(() => import('./pages/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const EraVerse = lazyWithRetry(() => import('./pages/EraVerse').then(m => ({ default: m.EraVerse })));
const CourseDetails = lazyWithRetry(() => import('./pages/CourseDetails').then(m => ({ default: m.CourseDetails })));
const PracticeTests = lazyWithRetry(() => import('./pages/PracticeTests').then(m => ({ default: m.PracticeTests })));
const Dashboard = lazyWithRetry(() => import('./pages/ielts/Dashboard').then(m => ({ default: m.Dashboard })));
const PetDashboard = lazyWithRetry(() => import('./pages/pet/Dashboard').then(m => ({ default: m.Dashboard })));
const KetDashboard = lazyWithRetry(() => import('./pages/ket/Dashboard').then(m => ({ default: m.Dashboard })));
const CreateAssignment = lazyWithRetry(() => import('./pages/CreateAssignment').then(m => ({ default: m.CreateAssignment })));
const ViewAssignment = lazyWithRetry(() => import('./pages/ViewAssignment').then(m => ({ default: m.ViewAssignment })));
const TestResult = lazyWithRetry(() => import('./pages/TestResult').then(m => ({ default: m.TestResult })));
const ParentTestResult = lazyWithRetry(() => import('./pages/ParentTestResult').then(m => ({ default: m.ParentTestResult })));
const EraAIIeltsApp = lazyWithRetry(() => import('./pages/EraAIIeltsApp').then(m => ({ default: m.EraAIIeltsApp })));
const ComputerWritingTest = lazyWithRetry(() => import('./pages/ComputerWritingTest').then(m => ({ default: m.ComputerWritingTest })));
const ComputerSpeakingTest = lazyWithRetry(() => import('./pages/ComputerSpeakingTest').then(m => ({ default: m.ComputerSpeakingTest })));
const ComputerReadingTest = lazyWithRetry(() => import('./pages/ComputerReadingTest').then(m => ({ default: m.ComputerReadingTest })));
const ComputerListeningTest = lazyWithRetry(() => import('./pages/ComputerListeningTest').then(m => ({ default: m.ComputerListeningTest })));
const ImageGenerator = lazyWithRetry(() => import('./pages/ImageGenerator').then(m => ({ default: m.ImageGenerator })));
const EmbedTest = lazyWithRetry(() => import('./pages/EmbedTest').then(m => ({ default: m.EmbedTest })));
const CharacterLibrary3D = lazyWithRetry(() => import('./components/CharacterLibrary3D').then(m => ({ default: m.CharacterLibrary3D })));

function PageLoading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
      <div className="w-9 h-9 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Loading...</p>
    </div>
  );
}

function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode, adminOnly?: boolean }) {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return <PageLoading />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function DashboardRedirect() {
  const { userCourse } = useAuth();
  const c = (userCourse || '').toLowerCase();
  if (c === 'flyers' || c === 'flyer') return <Navigate to="/flyers/dashboard" replace />;
  if (c === 'pet') return <Navigate to="/pet/dashboard" replace />;
  if (c === 'ket') return <Navigate to="/ket/dashboard" replace />;
  return <Navigate to="/ielts/dashboard" replace />;
}

class RouteErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Route load error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Page update available</h2>
            <p className="text-sm text-slate-600">
              A page module could not be loaded. Reload to fetch the latest version.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-[#005587] hover:bg-[#00446C] text-white text-xs font-semibold cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent() {
  return (
    <BrowserRouter>
      <RouteErrorBoundary>
        <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/test/writing/:id" element={<ProtectedRoute><ComputerWritingTest /></ProtectedRoute>} />
          <Route path="/test/speaking/:id" element={<ProtectedRoute><ComputerSpeakingTest /></ProtectedRoute>} />
          <Route path="/test/reading/:id" element={<ProtectedRoute><ComputerReadingTest /></ProtectedRoute>} />
          <Route path="/test/listening/:id" element={<ProtectedRoute><ComputerListeningTest /></ProtectedRoute>} />
          <Route path="/test/embed" element={<ProtectedRoute><EmbedTest /></ProtectedRoute>} />
          
          <Route path="*" element={
            <Layout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/courses/:id" element={<CourseDetails />} />
                <Route path="/practice-tests" element={<PracticeTests />} />
                <Route path="/eraverse" element={<EraVerse />} />
                <Route path="/login" element={<Login />} />
                <Route path="/dashboard" element={<ProtectedRoute><DashboardRedirect /></ProtectedRoute>} />
                <Route path="/ielts/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/flyers/dashboard" element={<ProtectedRoute><FlyersDashboard /></ProtectedRoute>} />
                <Route path="/movers/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/starters/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/pre-starter/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/pet/dashboard" element={<ProtectedRoute><PetDashboard /></ProtectedRoute>} />
                <Route path="/ket/dashboard" element={<ProtectedRoute><KetDashboard /></ProtectedRoute>} />
                <Route path="/shared/dashboard/:userId" element={<Dashboard isShared={true} isParentView={true} />} />
                <Route path="/shared/pet/dashboard/:userId" element={<PetDashboard isShared={true} isParentView={true} />} />
                <Route path="/shared/ket/dashboard/:userId" element={<KetDashboard isShared={true} isParentView={true} />} />
                <Route path="/shared/flyers/dashboard/:userId" element={<FlyersDashboard isShared={true} isParentView={true} />} />
                <Route path="/shared/results/:id" element={<ParentTestResult />} />
                <Route path="/parent/dashboard/:userId" element={<Dashboard isShared={true} isParentView={true} />} />
                <Route path="/parent/pet/dashboard/:userId" element={<PetDashboard isShared={true} isParentView={true} />} />
                <Route path="/parent/ket/dashboard/:userId" element={<KetDashboard isShared={true} isParentView={true} />} />
                <Route path="/parent/flyers/dashboard/:userId" element={<FlyersDashboard isShared={true} isParentView={true} />} />
                <Route path="/parent/results/:id" element={<ParentTestResult />} />
                <Route path="/writing-examiner" element={<ProtectedRoute><EraAIIeltsApp /></ProtectedRoute>} />
                <Route path="/results/:id" element={<ProtectedRoute><TestResult /></ProtectedRoute>} />
                <Route path="/assignment/:id" element={<ProtectedRoute><ViewAssignment /></ProtectedRoute>} />
                
                {/* Teacher routes */}
                <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
                <Route path="/classes/assignments" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
                <Route path="/classes/create" element={<ProtectedRoute adminOnly><CreateAssignment /></ProtectedRoute>} />
                <Route path="/image-generator" element={<ProtectedRoute adminOnly><ImageGenerator /></ProtectedRoute>} />
                <Route path="/3d-characters" element={<ProtectedRoute adminOnly><CharacterLibrary3D /></ProtectedRoute>} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          } />
        </Routes>
        </Suspense>
      </RouteErrorBoundary>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </AuthProvider>
  );
}
