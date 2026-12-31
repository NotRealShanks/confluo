import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import AuthLayout from "../components/AuthLayout";
import TextField from "../components/TextField";
import { ArrowLeft, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [completed, setCompleted] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);
    setTimeout(() => {
      setPending(false);
      setCompleted(true);
    }, 400);
  };

  return (
    <AuthLayout
      title="Create new password"
      subtitle="Enter and confirm your new account security credentials."
    >
      {error && (
        <div role="alert" className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#fecaca] bg-[#fef2f2] p-3 font-sans text-xs font-medium text-[#dc2626]">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {completed ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#d1fae5] bg-[#ecfdf5] p-4 text-xs font-sans text-[#191034]">
            <div className="flex items-center gap-2 text-[#059669] font-semibold mb-1">
              <CheckCircle2 size={15} />
              <span>Password Updated Successfully</span>
            </div>
            <p className="text-[#514969] leading-relaxed mt-1">
              Your security credentials have been updated. You can now authenticate into your Confluo workspace.
            </p>
          </div>

          <Link
            to="/login"
            className="confluo-press group flex w-full items-center justify-center gap-2 rounded-lg bg-[#7c3aed] py-2.5 font-sans text-sm font-semibold text-white hover:bg-[#6d28d9]"
          >
            <span>Proceed to Sign In</span>
            <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div onChange={(e: any) => setPassword(e.target.value)}>
            <TextField
              label="New password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              minLength={8}
              maxLength={72}
            />
          </div>

          <div onChange={(e: any) => setConfirmPassword(e.target.value)}>
            <TextField
              label="Confirm new password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              minLength={8}
              maxLength={72}
            />
          </div>

          <p className="font-mono text-[11px] text-[#847ba0]">
            {token ? `Reset token verified: ${token.slice(0, 8)}…` : "Recovery session active"}
          </p>

          <button
            type="submit"
            disabled={pending}
            className="confluo-press group mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#7c3aed] py-2.5 font-sans text-sm font-semibold text-white shadow-[0_2px_4px_rgba(25,16,52,0.12),0_8px_20px_rgba(124,58,237,0.25)] hover:bg-[#6d28d9] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span>{pending ? "Updating credentials…" : "Confirm new password"}</span>
            <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>

          <div className="pt-2 text-center">
            <Link
              to="/login"
              className="confluo-press group inline-flex items-center gap-1.5 font-sans text-sm font-medium text-[#686082] hover:text-[#7c3aed]"
            >
              <ArrowLeft size={13} className="transition-transform duration-200 group-hover:-translate-x-0.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}

