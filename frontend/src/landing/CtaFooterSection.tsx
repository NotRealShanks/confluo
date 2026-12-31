import { Link } from "react-router";
import { ArrowRight, Terminal } from "lucide-react";
import { motion } from "motion/react";
import { handleSmoothAnchorClick } from "../utils/smoothScroll";

export function CtaFooterSection() {
  return (
    <footer className="relative bg-white overflow-hidden">
      {/* Final Call to Action on Fly.io Warm Cream Band */}
      <div className="relative border-b border-[#e4dff5] bg-[#f4f6eb] overflow-hidden">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[720px] h-[300px] bg-[radial-gradient(ellipse_at_top,rgba(186,197,255,0.45),rgba(243,162,194,0.2)_52%,transparent_76%)] pointer-events-none blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="max-w-2xl mx-auto"
          >
            <span className="inline-block rounded-full border border-[#d5cfef] bg-white px-3 py-1 font-mono text-[11px] font-medium text-[#7c3aed] mb-6">
              Ready in seconds
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.025em] text-[#191034] leading-tight">
              Your next project deserves a shared workspace.
            </h2>

            <p className="mt-4 text-base sm:text-lg text-[#686082] font-sans leading-relaxed">
              Invite your team, write code without collisions, and execute in cloud sandboxes in seconds.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/signup"
                className="confluo-press group inline-flex items-center gap-2 rounded-lg bg-[#7c3aed] text-white px-7 py-3.5 font-sans text-sm font-semibold hover:bg-[#6d28d9] shadow-[0_2px_4px_rgba(25,16,52,0.12),0_10px_28px_rgba(124,58,237,0.28)] focus-visible:outline-2 focus-visible:outline-[#7c3aed] focus-visible:outline-offset-2"
              >
                <span>Start coding together</span>
                <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>

              <Link
                to="/login"
                className="confluo-press inline-flex items-center gap-2 rounded-lg border border-[#d5cfef] bg-white px-6 py-3.5 font-sans text-sm font-medium text-[#191034] hover:border-[#7c3aed]/50 hover:bg-[#f4f3fb]"
              >
                <span>Sign in to account</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Structured Footer Links & Bottom Status Bar */}
      <div className="bg-white py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 pb-10 border-b border-[#ece9fd]">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="confluo-press flex items-center gap-2 text-[#191034] hover:text-[#7c3aed] transition-colors">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#d5cfef] bg-[#f4f3fb] text-[#7c3aed]">
                <Terminal size={13} />
              </span>
              <span className="font-display text-lg font-medium tracking-[-0.02em] text-[#191034]">Confluo</span>
            </Link>
            <p className="mt-3 text-sm text-[#686082] leading-relaxed font-sans max-w-xs">
              Real-time collaborative cloud IDE powered by Yjs CRDTs, Monaco Editor, and E2B micro-VMs.
            </p>
          </div>

          <div className="space-y-2.5 text-sm font-sans">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#191034] font-semibold">Product</div>
            <ul className="space-y-2 text-[#686082]">
              <li><a href="#features" onClick={handleSmoothAnchorClick("features")} className="hover:text-[#7c3aed] transition-colors">Capabilities</a></li>
              <li><a href="#how-it-works" onClick={handleSmoothAnchorClick("how-it-works")} className="hover:text-[#7c3aed] transition-colors">Workflow</a></li>
              <li><a href="#sandbox" onClick={handleSmoothAnchorClick("sandbox")} className="hover:text-[#7c3aed] transition-colors">E2B Sandboxes</a></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm font-sans">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#191034] font-semibold">Workspace</div>
            <ul className="space-y-2 text-[#686082]">
              <li><Link to="/signup" className="hover:text-[#7c3aed] transition-colors">Create Account</Link></li>
              <li><Link to="/login" className="hover:text-[#7c3aed] transition-colors">Sign In</Link></li>
              <li><Link to="/dashboard" className="hover:text-[#7c3aed] transition-colors">Dashboard</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm font-sans">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#191034] font-semibold">Security</div>
            <ul className="space-y-2 text-[#686082]">
              <li>Memory-only JWT tokens</li>
              <li>HttpOnly refresh cookies</li>
              <li>Hardware micro-VM isolation</li>
            </ul>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#847ba0]">
          <span>© {new Date().getFullYear()} Confluo. All rights reserved.</span>
          <div className="flex items-center gap-1.5 text-[#514969]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10b981] animate-pulse" />
            <span>All systems operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
