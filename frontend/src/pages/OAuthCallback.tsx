import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../auth/context";
import { Terminal } from "lucide-react";

export default function OAuthCallback() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const handled = useRef(false);

  useEffect(() => {
    // StrictMode runs effects twice in dev; the ref keeps this one-shot
    if (handled.current) return;
    handled.current = true;

    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
    // Remove the token from the address bar and history right away
    window.history.replaceState(null, "", window.location.pathname);

    if (!token) {
      navigate("/login?error=missing_token", { replace: true });
      return;
    }

    void (async () => {
      let ok = await signIn(token);
      if (!ok) {
        await new Promise((r) => setTimeout(r, 600));
        ok = await signIn(token);
      }
      navigate(ok ? "/dashboard" : "/login?error=profile_fetch_failed", { replace: true });
    })();
  }, [signIn, navigate]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f4f3fb] p-4 font-mono text-xs text-[#686082]">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-[#d5cfef] bg-white p-8 shadow-[0_24px_60px_-24px_rgba(25,16,52,0.16)]">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#d5cfef] bg-[#f4f3fb] text-[#7c3aed]">
          <Terminal size={18} />
        </div>
        <div className="flex items-center gap-2 text-[#191034]">
          <span className="h-2 w-2 rounded-full bg-[#7c3aed] animate-ping" />
          <span className="font-semibold">AUTHENTICATING OAUTH2 SESSION…</span>
        </div>
        <p className="text-[11px] text-[#686082]">Verifying authorization grant and establishing secure JWT session.</p>
      </div>
    </div>
  );
}
