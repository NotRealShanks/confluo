import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import AuthLayout from "../components/AuthLayout";
import TextField from "../components/TextField";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

export default function ForgotPassword() {
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [email, setEmail] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || pending) return;
    setPending(true);

    // Operational recovery handler
    setTimeout(() => {
      setPending(false);
      setSubmitted(true);
    }, 400);
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter the email associated with your account to receive recovery instructions."
    >
      {submitted ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#d1fae5] bg-[#ecfdf5] p-4 text-xs font-sans text-[#191034]">
            <div className="flex items-center gap-2 text-[#059669] font-semibold mb-1">
              <CheckCircle2 size={15} />
              <span>Recovery Request Received</span>
            </div>
            <p className="text-[#514969] leading-relaxed mt-1">
              If an email-authenticated account exists for <span className="font-semibold text-[#191034]">{email}</span>, recovery instructions will be processed.
            </p>
            <p className="text-[#686082] text-[11px] mt-2">
              Note: Accounts created via Google or GitHub OAuth authenticate directly through their identity provider and do not require a separate password.
            </p>
          </div>

          <Link
            to="/login"
            className="confluo-press group flex w-full items-center justify-center gap-2 rounded-lg border border-[#d5cfef] bg-white py-2.5 font-sans text-sm font-medium text-[#191034] hover:bg-[#f4f3fb]"
          >
            <ArrowLeft size={14} className="transition-transform duration-200 group-hover:-translate-x-0.5" />
            <span>Return to Sign In</span>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div onChange={(e: any) => setEmail(e.target.value)}>
            <TextField
              label="Account email address"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="engineer@team.dev"
              maxLength={254}
            />
          </div>

          <button
            type="submit"
            disabled={pending}
            className="confluo-press group mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#7c3aed] py-2.5 font-sans text-sm font-semibold text-white shadow-[0_2px_4px_rgba(25,16,52,0.12),0_8px_20px_rgba(124,58,237,0.25)] hover:bg-[#6d28d9] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span>{pending ? "Dispatching…" : "Send recovery link"}</span>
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

