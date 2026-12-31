import { oauthUrl } from "../api/client";
import { GitHubIcon, GoogleIcon } from "./icons";

const BUTTON_CLASS =
  "flex w-full items-center justify-center gap-2.5 rounded-lg border border-[#d5cfef] bg-white px-4 py-2.5 font-sans text-sm font-medium text-[#191034] shadow-[0_1px_2px_rgba(25,16,52,0.03)] transition-all hover:border-[#7c3aed]/50 hover:bg-[#f4f3fb]";

export default function OAuthButtons() {
  return (
    <>
      <div className="my-5 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#847ba0]">
        <span className="h-px flex-1 bg-[#e4dff5]" />
        <span>or continue with</span>
        <span className="h-px flex-1 bg-[#e4dff5]" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <a href={oauthUrl("google")} className={BUTTON_CLASS}>
          <GoogleIcon />
          <span>Continue with Google</span>
        </a>
        <a href={oauthUrl("github")} className={BUTTON_CLASS}>
          <GitHubIcon />
          <span>Continue with GitHub</span>
        </a>
      </div>
    </>
  );
}
