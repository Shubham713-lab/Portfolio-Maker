import React, { Suspense, lazy } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useParams,
} from "react-router-dom";
import { Loader2 } from "lucide-react";
import { AuthProvider } from "./context/AuthContext";

const LandingPage = lazy(() =>
  import("./pages/LandingPage").then((m) => ({ default: m.LandingPage }))
);
const AuthPage = lazy(() =>
  import("./pages/AuthPage").then((m) => ({ default: m.AuthPage }))
);
const DashboardPage = lazy(() =>
  import("./pages/DashboardPage").then((m) => ({ default: m.DashboardPage }))
);
const PublicPortfolioPage = lazy(() =>
  import("./pages/PublicPortfolioPage").then((m) => ({
    default: m.PublicPortfolioPage,
  }))
);
const PreviewPage = lazy(() =>
  import("./pages/PreviewPage").then((m) => ({ default: m.PreviewPage }))
);
const ExamplePage = lazy(() =>
  import("./pages/ExamplePage").then((m) => ({ default: m.ExamplePage }))
);

const PageLoader: React.FC = () => (
  <div className="flex min-h-screen items-center justify-center bg-bg text-ink-muted">
    <div className="flex items-center gap-2.5 text-sm">
      <Loader2 className="h-4 w-4 animate-spin text-accent" />
      <span>Loading…</span>
    </div>
  </div>
);

const UserAliasRedirect: React.FC = () => {
  const { username = "" } = useParams();
  return <Navigate to={`/p/${username}`} replace />;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/preview" element={<PreviewPage />} />
            <Route path="/example" element={<ExamplePage />} />
            <Route path="/p/:username" element={<PublicPortfolioPage />} />
            <Route path="/u/:username" element={<UserAliasRedirect />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
