import { Link, Navigate, useLocation, useSearchParams } from "react-router";
import { login } from "../api/auth";
import { useAuth } from "../auth/context";
import { formValue, useAuthSubmit } from "../auth/useAuthSubmit";
import AuthLayout from "../components/AuthLayout";
import OAuthButtons from "../components/OAuthButtons";
import SessionConflictModal from "../components/SessionConflictModal";
import TextField from "../components/TextField";
import { AlertCircle, ArrowRight } from "lucide-react";

// Codes come from OAuth2LoginHandler on the backend
const ERROR_MESSAGES: Record<string, string> = {
  email_conflict:
    "This email is already registered with a different sign-in method. Use the method you signed up with.",
  email_unverified: "The provider did not return a verified email address.",
  oauth_failed: "Sign-in was cancelled or failed. Please try again.",
  oauth_session_expired: "Your OAuth sign-in session expired or cookies were blocked. Please try again.",
  access_denied: "Sign-in was cancelled at the identity provider.",
  email_fetch_failed: "Could not read a primary verified email from GitHub. Verify your GitHub email and try again.",
  profile_fetch_failed: "Signed in with provider, but could not load your profile from the Confluo server. Please try again.",
  invalid_profile: "The provider returned an incomplete profile.",
  unsupported_provider: "That sign-in provider is not supported.",
  missing_token: "Sign-in did not complete. Please try again.",
};

export default function Login() {
  const { status } = useAuth();
  const [params] = useSearchParams();
  const location = useLocation();
  const requestedFrom = (location.state as { from?: string } | null)?.from;
  const redirectTarget =
    requestedFrom &&
    requestedFrom.startsWith("/") &&
    !requestedFrom.startsWith("//") &&
    !requestedFrom.startsWith("/login") &&
    !requestedFrom.startsWith("/signup")
      ? requestedFrom
      : "/dashboard";

  const { submit, pending, formError, fieldErrors, conflictData, clearConflict } = useAuthSubmit((data) =>
    login(formValue(data, "email").trim(), formValue(data, "password")),
  );

  if (status === "authenticated") {
    return <Navigate to={redirectTarget} replace />;
  }

  const code = params.get("error");
  const oauthError = code ? (ERROR_MESSAGES[code] ?? "Something went wrong. Please try again.") : null;
  const alertMessage = formError ?? oauthError;

  return (
    <AuthLayout
      title="Sign in to Confluo"
      subtitle="Access your collaborative workspaces and cloud sandboxes."
    >
      {alertMessage && (
        <div role="alert" className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#fecaca] bg-[#fef2f2] p-3 font-sans text-xs font-medium text-[#dc2626]">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{alertMessage}</span>
        </div>
      )}

      <form onSubmit={submit} className="space-y-4">
        <TextField
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="engineer@team.dev"
          maxLength={254}
          error={fieldErrors.email}
        />
        <TextField
          label="Password"
          labelAction={
            <Link
              to="/forgot-password"
              className="font-sans text-xs font-medium text-[#7c3aed] hover:text-[#6d28d9] transition-colors"
            >
              Forgot password?
            </Link>
          }
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          maxLength={72}
          error={fieldErrors.password}
        />

        <button
          type="submit"
          disabled={pending}
          className="confluo-press group mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#7c3aed] py-2.5 font-sans text-sm font-semibold text-white shadow-[0_2px_4px_rgba(25,16,52,0.12),0_8px_20px_rgba(124,58,237,0.25)] hover:bg-[#6d28d9] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span>{pending ? "Authenticating…" : "Sign in to workspace"}</span>
          <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      </form>

      <OAuthButtons />

      <p className="mt-6 text-center font-sans text-sm text-[#686082]">
        Don't have an account?{" "}
        <Link to="/signup" className="text-[#7c3aed] font-semibold hover:underline">
          Create account
        </Link>
      </p>

      {conflictData && (
        <SessionConflictModal
          confirmationToken={conflictData.confirmationToken}
          activeSession={conflictData.activeSession}
          onCancel={clearConflict}
          onSuccess={clearConflict}
        />
      )}
    </AuthLayout>
  );
}
