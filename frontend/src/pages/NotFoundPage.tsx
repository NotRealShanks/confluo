import { Link } from "react-router";
import { Terminal, ArrowLeft, FolderKanban } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#f4f3fb] px-4 py-12 text-[#191034] selection:bg-[#7c3aed] selection:text-white">
      <div
        className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-[380px] w-[720px] rounded-full bg-[radial-gradient(ellipse,rgba(186,197,255,0.45),rgba(243,162,194,0.2)_55%,transparent_80%)] blur-3xl"
        aria-hidden="true"
      />

      <div className="relative w-full max-w-md rounded-3xl border border-[#d5cfef] bg-white p-8 sm:p-10 text-center shadow-[0_24px_60px_-24px_rgba(25,16,52,0.16)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d5cfef] bg-[#f4f3fb] text-[#7c3aed] mb-5">
          <Terminal size={22} />
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#fecaca] bg-[#fef2f2] px-3 py-0.5 font-mono text-[10px] font-medium text-[#dc2626] mb-3">
          <span>HTTP 404</span>
          <span className="text-[#fca5a5]">/</span>
          <span>ROUTE_NOT_FOUND</span>
        </div>

        <h1 className="font-display text-3xl font-medium tracking-[-0.025em] text-[#191034]">
          Workspace Not Found
        </h1>

        <p className="mt-2.5 text-sm text-[#686082] leading-relaxed font-sans">
          The requested URL path does not resolve to an existing project, workspace, or resource.
        </p>

        <div className="mt-7 flex flex-col gap-2.5 font-sans text-sm">
          <Link
            to="/dashboard"
            className="confluo-press flex items-center justify-center gap-2 rounded-lg bg-[#7c3aed] py-2.5 font-semibold text-white hover:bg-[#6d28d9]"
          >
            <FolderKanban size={15} />
            <span>Return to Workspaces</span>
          </Link>

          <Link
            to="/"
            className="confluo-press group flex items-center justify-center gap-2 rounded-lg border border-[#d5cfef] bg-white py-2.5 font-medium text-[#191034] hover:bg-[#f4f3fb]"
          >
            <ArrowLeft size={14} className="transition-transform duration-200 group-hover:-translate-x-0.5" />
            <span>Back to Homepage</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

