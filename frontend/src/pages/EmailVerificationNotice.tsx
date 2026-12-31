import { Link, useSearchParams } from "react-router";
import AuthLayout from "../components/AuthLayout";
import { Mail, CheckCircle2, ArrowRight } from "lucide-react";

export default function EmailVerificationNotice() {
  const [params] = useSearchParams();
  const email = params.get("email") || "your registered email";

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Complete your developer profile setup to ensure secure project access."
    >
      <div className="space-y-5">
        <div className="flex items-center justify-center py-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#d5cfef] bg-[#f4f3fb] text-[#7c3aed] shadow-[0_8px_24px_rgba(124,58,237,0.16)]">
            <Mail size={30} />
          </div>
        </div>

        <div className="rounded-xl border border-[#d5cfef] bg-[#f4f3fb] p-4 font-sans text-sm text-[#191034] space-y-2">
          <div className="flex items-center gap-2 text-[#059669] font-semibold text-xs">
            <CheckCircle2 size={14} />
            <span>Verification Link Dispatched</span>
          </div>
          <p className="text-[#514969] leading-relaxed text-xs">
            We have sent an authentication verification message to <span className="font-semibold text-[#191034]">{email}</span>. Click the link in the message to activate your workspace credentials.
          </p>
        </div>

        <div className="rounded-xl border border-[#e4e7d4] bg-[#f4f6eb] p-3 text-xs font-sans text-[#686082]">
          <span className="font-semibold text-[#191034]">Using Google or GitHub?</span> Third-party OAuth logins are pre-verified automatically by their respective providers.
        </div>

        <Link
          to="/login"
          className="confluo-press group flex w-full items-center justify-center gap-2 rounded-lg bg-[#7c3aed] py-2.5 font-sans text-sm font-semibold text-white hover:bg-[#6d28d9]"
        >
          <span>Return to Sign In</span>
          <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </AuthLayout>
  );
}

