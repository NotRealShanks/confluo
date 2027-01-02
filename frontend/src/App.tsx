import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import RequireAuth from "./components/RequireAuth";
import { PageTransition } from "./components/PageTransition";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import EmailVerificationNotice from "./pages/EmailVerificationNotice";
import OAuthCallback from "./pages/OAuthCallback";
import LandingPage from "./pages/LandingPage";
import { useAuth } from "./auth/context";
import { smoothScrollToSection } from "./utils/smoothScroll";

import NotFoundPage from "./pages/NotFoundPage";

const Home = lazy(() => import("./pages/Home"));
const ProjectPage = lazy(() => import("./pages/ProjectPage"));
const GuestProjectPage = lazy(() => import("./pages/GuestProjectPage"));
const CreateProjectPage = lazy(() => import("./pages/CreateProjectPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const ProfileSettingsPage = lazy(() => import("./pages/ProfileSettingsPage"));

function RootEntry() {
  const { status } = useAuth();

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#f4f3fb] flex items-center justify-center font-mono text-xs text-[#686082]">
        <span className="inline-block w-2 h-2 rounded-full bg-[#7c3aed] animate-ping mr-2.5" />
        INITIALIZING CONFLUO…
      </div>
    );
  }

  if (status === "authenticated") {
    return <Home />;
  }

  return <LandingPage />;
}

export default function App() {
  const location = useLocation();

  // Honor hash links arriving from another route (e.g. /login -> /landing#features)
  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const timer = window.setTimeout(() => {
      smoothScrollToSection(id);
    }, 340);
    return () => window.clearTimeout(timer);
  }, [location.pathname, location.hash]);

  const handleExitComplete = () => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* Slim route-transition indicator along the top edge */}
      {location.key !== "default" && (
        <motion.div
          key={location.key}
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 1, opacity: [1, 1, 0] }}
          transition={{ duration: 0.52, times: [0, 0.72, 1], ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed top-0 left-0 right-0 z-[100] h-[2px] origin-left bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#6ee7b7]"
        />
      )}

      <div className={/^\/(projects\/(?!new$)|share\/)/.test(location.pathname) ? "" : "site"}>
      <Suspense fallback={<div role="status" className="grid min-h-screen place-items-center bg-surface-secondary text-text-secondary">
        Loading Confluo…
      </div>}>
      <AnimatePresence mode="wait" initial={false} onExitComplete={handleExitComplete}>
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <PageTransition>
                <RootEntry />
              </PageTransition>
            }
          />
          <Route
            path="/landing"
            element={
              <PageTransition>
                <LandingPage />
              </PageTransition>
            }
          />
          <Route
            path="/login"
            element={
              <PageTransition>
                <Login />
              </PageTransition>
            }
          />
          <Route
            path="/signup"
            element={
              <PageTransition>
                <Signup />
              </PageTransition>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <PageTransition>
                <ForgotPassword />
              </PageTransition>
            }
          />
          <Route
            path="/reset-password"
            element={
              <PageTransition>
                <ResetPassword />
              </PageTransition>
            }
          />
          <Route
            path="/verify-email"
            element={
              <PageTransition>
                <EmailVerificationNotice />
              </PageTransition>
            }
          />
          <Route
            path="/oauth/callback"
            element={
              <PageTransition variant="fade">
                <OAuthCallback />
              </PageTransition>
            }
          />
          <Route
            path="/share/:token"
            element={
              <PageTransition variant="fade">
                <GuestProjectPage />
              </PageTransition>
            }
          />
          <Route element={<RequireAuth />}>
            <Route
              path="/dashboard"
              element={
                <PageTransition>
                  <Home />
                </PageTransition>
              }
            />
            <Route
              path="projects/new"
              element={
                <PageTransition>
                  <CreateProjectPage />
                </PageTransition>
              }
            />
            <Route
              path="projects/:id"
              element={
                <PageTransition variant="fade">
                  <ProjectPage />
                </PageTransition>
              }
            />
            <Route
              path="profile"
              element={
                <PageTransition>
                  <ProfilePage />
                </PageTransition>
              }
            />
            <Route
              path="settings/profile"
              element={
                <PageTransition>
                  <ProfileSettingsPage />
                </PageTransition>
              }
            />
          </Route>
          <Route
            path="*"
            element={
              <PageTransition>
                <NotFoundPage />
              </PageTransition>
            }
          />
        </Routes>
      </AnimatePresence>
      </Suspense>
      </div>
    </MotionConfig>
  );
}
