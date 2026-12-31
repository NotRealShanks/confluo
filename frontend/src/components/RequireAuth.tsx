import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../auth/context";

export default function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#f4f3fb] flex items-center justify-center font-mono text-xs text-[#686082]">
        <span className="inline-block w-2 h-2 rounded-full bg-[#7c3aed] animate-ping mr-2.5" />
        AUTHENTICATING…
      </div>
    );
  }
  if (status === "anonymous") {
    const from = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to="/login" replace state={{ from }} />;
  }
  return <Outlet />;
}
