import { ThemeToggle } from "./ThemeToggle";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Terminal, ArrowLeft, CheckCircle2, ShieldCheck, Zap } from "lucide-react";

export default function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#f4f3fb] px-4 py-6 sm:py-8 text-[#191034] selection:bg-[#7c3aed] selection:text-white">
      {/* Fly.io-inspired soft atmospheric washes */}
      <div
        className="pointer-events-none absolute -top-28 -left-24 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(186,197,255,0.55),transparent_70%)] blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-24 h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(243,162,194,0.38),rgba(244,246,235,0.55)_52%,transparent_75%)] blur-3xl"
        aria-hidden="true"
      />

      {/* Split Auth Card */}
      <div className="relative z-10 grid w-full max-w-md lg:max-w-[920px] grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl border border-[#d5cfef] bg-white shadow-[0_28px_70px_-24px_rgba(25,16,52,0.18)]">
        {/* Left: Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            {/* Brand Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#ece9fd]">
              <Link to="/" className="confluo-press flex items-center gap-2.5 group">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#d5cfef] bg-[#f4f3fb] text-[#7c3aed] font-mono text-xs font-bold transition-colors group-hover:bg-[#ece9fd] group-hover:border-[#7c3aed]/50">
                  <Terminal size={15} />
                </span>
                <span className="font-display text-xl font-medium tracking-[-0.02em] text-[#191034]">
                  Confluo
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#7c3aed] ml-1.5 align-baseline" />
                </span>
              </Link>

              <ThemeToggle />
              <Link
                to="/"
                className="confluo-press group inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-sans text-xs font-medium text-[#686082] hover:bg-[#f4f3fb] hover:text-[#7c3aed]"
              >
                <ArrowLeft size={13} className="transition-transform duration-200 group-hover:-translate-x-0.5" />
                <span>Home</span>
              </Link>
            </div>

            {/* Title & Context */}
            <div className="mt-5">
              <h1 className="font-display text-3xl font-medium tracking-[-0.025em] text-[#191034] leading-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1.5 text-sm text-[#686082] leading-relaxed font-sans">
                  {subtitle}
                </p>
              )}
            </div>

            {/* Form & Actions */}
            <div className="mt-5">{children}</div>
          </div>
        </div>

        {/* Right: Deep Midnight-Plum Showcase Panel (Fly.io contrast style) */}
        <aside className="hidden lg:flex lg:col-span-5 relative flex-col justify-between bg-[#191034] p-7 text-white overflow-hidden">
          <div
            className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.55),transparent_70%)] blur-2xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(243,162,194,0.28),transparent_70%)] blur-2xl"
            aria-hidden="true"
          />

          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#e6e0fe]">
              <Zap size={11} className="text-[#6ee7b7]" />
              <span>Cloud IDE • Micro-VMs</span>
            </span>

            <h2 className="mt-4 font-display text-[1.75rem] font-medium leading-[1.15] tracking-[-0.02em] text-white">
              Shared codebases, fast-booting sandboxes.
            </h2>
            <p className="mt-3 text-sm text-[#d5cfef]/85 leading-relaxed font-sans">
              Write together with CRDT sync, review lines inline, and run code in isolated containers—zero local setup required.
            </p>
          </div>

          {/* Embedded Terminal Card */}
          <div className="relative my-5 rounded-2xl border border-white/10 bg-[#120a26]/90 p-4 font-mono text-[11px] leading-relaxed shadow-xl">
            <div className="flex items-center gap-1.5 pb-3 mb-3 border-b border-white/10">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]/80" />
              <span className="ml-2 text-[10px] text-[#a39ac1]">~/workspace</span>
            </div>
            <div className="space-y-1.5">
              <div className="text-white">$ confluo open consensus.ts</div>
              <div className="text-[#6ee7b7]">✓ Connected 3 CRDT peers (&lt;5ms)</div>
              <div className="text-white mt-2">$ e2b run --runtime node22</div>
              <div className="text-[#c4b5fd]">→ Booting isolated micro-VM...</div>
              <div className="text-[#6ee7b7]">✓ Ready · zero conflicts</div>
            </div>
          </div>

          <div className="relative space-y-2 text-xs text-[#d5cfef] font-sans">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={14} className="text-[#6ee7b7] shrink-0" />
              <span>Instant Google &amp; GitHub OAuth</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-[#6ee7b7] shrink-0" />
              <span>Memory-only JWT &amp; HttpOnly cookies</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Footer Meta */}
      <div className="relative z-10 mt-4 text-center font-mono text-[11px] text-[#847ba0]">
        <span>Protected by enterprise-grade cryptographic authentication</span>
      </div>
    </main>
  );
}
