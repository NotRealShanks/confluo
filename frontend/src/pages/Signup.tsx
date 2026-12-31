import { Link, Navigate, useLocation } from "react-router";
import { signup } from "../api/auth";
import { useAuth } from "../auth/context";
import { formValue, useAuthSubmit } from "../auth/useAuthSubmit";
import AuthLayout from "../components/AuthLayout";
import OAuthButtons from "../components/OAuthButtons";
import TextField from "../components/TextField";
import { AlertCircle, ArrowRight } from "lucide-react";

export default function Signup() {
  const { status } = useAuth();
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

  const { submit, pending, formError, fieldErrors } = useAuthSubmit((data) =>
    signup(formValue(data, "name").trim(), formValue(data, "email").trim(), formValue(data, "password")),
  );

  if (status === "authenticated") {
    return <Navigate to={redirectTarget} replace />;
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start collaborating on code and running sandboxes instantly."
    >
      {formError && (
        <div role="alert" className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#fecaca] bg-[#fef2f2] p-3 font-sans text-xs font-medium text-[#dc2626]">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={submit} className="space-y-4">
        <TextField
          label="Display Name"
          name="name"
          autoComplete="name"
          placeholder="Elena Rostova"
          maxLength={100}
          error={fieldErrors.name}
        />
        <TextField
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="engineer@team.dev"
          maxLength={254}
          error={fieldErrors.email}
        />
        <div>
          <TextField
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            minLength={8}
            maxLength={72}
            error={fieldErrors.password}
          />
          <p className="mt-1.5 font-sans text-xs text-[#847ba0]">
            Must be at least 8 characters.
          </p>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="confluo-press group mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#7c3aed] py-2.5 font-sans text-sm font-semibold text-white shadow-[0_2px_4px_rgba(25,16,52,0.12),0_8px_20px_rgba(124,58,237,0.25)] hover:bg-[#6d28d9] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span>{pending ? "Creating account…" : "Create Confluo Account"}</span>
          <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      </form>

      <OAuthButtons />

      <p className="mt-6 text-center font-sans text-sm text-[#686082]">
        Already have an account?{" "}
        <Link to="/login" className="text-[#7c3aed] font-semibold hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
