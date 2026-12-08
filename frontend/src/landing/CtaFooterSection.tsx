import { Link } from "react-router";
import { ArrowRight, Terminal } from "lucide-react";
import { motion } from "motion/react";

export function CtaFooterSection() {
  return (
    <footer className="relative border-t border-white/[0.06] bg-[#070709] overflow-hidden">
      {/* Background Radial Glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[640px] h-[320px] bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.14),transparent_70%)] pointer-events-none blur-3xl -z-10"
        aria-hidden="true"
      />

      {/* Final Call to Action */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="max-w-2xl mx-auto"
        >
          <span className="inline-block rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-indigo-300 mb-6">
            Ready in seconds
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            Your next project deserves a shared workspace.
          </h2>

          <p className="mt-4 text-base sm:text-lg text-zinc-400 font-sans leading-relaxed">
            Invite your team, write code without collisions, and execute in cloud sandboxes in seconds.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-white text-zinc-950 px-7 py-3.5 font-sans text-sm font-semibold transition-all hover:bg-zinc-200 hover:shadow-[0_0_35px_rgba(255,255,255,0.25)] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              <span>Start coding together</span>
              <ArrowRight size={15} />
            </Link>

            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-6 py-3.5 font-sans text-sm font-medium text-zinc-300 transition-colors hover:border-white/20 hover:text-white hover:bg-white/[0.08]"
            >
              <span>Sign in to account</span>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Structured Footer Links & Bottom Status Bar */}
      <div className="border-t border-white/[0.06] py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 pb-10 border-b border-white/[0.06]">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 text-zinc-300 hover:text-white transition-colors">
              <span className="flex h-6 w-6 items-center justify-center rounded border border-white/10 bg-white/5 text-white">
                <Terminal size={12} />
              </span>
              <span className="font-display font-semibold tracking-tight text-white">Confluo</span>
            </Link>
            <p className="mt-3 text-xs text-zinc-500 leading-relaxed font-sans max-w-xs">
              Real-time collaborative cloud IDE powered by Yjs CRDTs, Monaco Editor, and E2B micro-VMs.
            </p>
          </div>

          <div className="space-y-2.5 text-xs font-sans">
            <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">Product</div>
            <ul className="space-y-2 text-zinc-500">
              <li><a href="#features" className="hover:text-zinc-200 transition-colors">Capabilities</a></li>
              <li><a href="#how-it-works" className="hover:text-zinc-200 transition-colors">Workflow</a></li>
              <li><a href="#sandbox" className="hover:text-zinc-200 transition-colors">E2B Sandboxes</a></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-xs font-sans">
            <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">Workspace</div>
            <ul className="space-y-2 text-zinc-500">
              <li><Link to="/signup" className="hover:text-zinc-200 transition-colors">Create Account</Link></li>
              <li><Link to="/login" className="hover:text-zinc-200 transition-colors">Sign In</Link></li>
              <li><Link to="/dashboard" className="hover:text-zinc-200 transition-colors">Dashboard</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-xs font-sans">
            <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">Security</div>
            <ul className="space-y-2 text-zinc-500">
              <li>Memory-only JWT tokens</li>
              <li>HttpOnly refresh cookies</li>
              <li>Hardware micro-VM isolation</li>
            </ul>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-zinc-500">
          <span>© {new Date().getFullYear()} Confluo. All rights reserved.</span>
          <div className="flex items-center gap-1.5 text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>All systems operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
