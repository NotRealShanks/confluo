import { Link } from "react-router";
import { ArrowRight, Sparkles, ChevronDown, ShieldCheck, Zap, Terminal } from "lucide-react";
import { motion } from "motion/react";
import { MultiplayerMockEditor } from "./MultiplayerMockEditor";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-28">
      {/* Architectural Grid & Ambient Spotlight Backdrop (Linear / Vercel style) */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_75%_55%_at_50%_15%,#000_55%,transparent_100%)]"
        aria-hidden="true"
      />
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[820px] h-[460px] bg-[radial-gradient(circle_at_50%_20%,rgba(99,102,241,0.18),rgba(16,185,129,0.05)_45%,transparent_70%)] pointer-events-none blur-3xl -z-10"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header Pitch Block */}
        <div className="flex flex-col items-center text-center">
          {/* Announcement Pill */}
          <motion.a
            href="#sandbox"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 text-xs text-zinc-300 mb-7 backdrop-blur-md shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-colors hover:border-indigo-400/40 hover:bg-white/[0.07]"
          >
            <Sparkles size={12} className="text-indigo-400" />
            <span className="font-medium text-white">Confluo 2.0</span>
            <span className="text-zinc-600">•</span>
            <span className="text-zinc-400 group-hover:text-zinc-200 transition-colors">
              Multiplayer CRDT + E2B Cloud Sandboxes
            </span>
            <ArrowRight size={11} className="text-zinc-500 group-hover:translate-x-0.5 group-hover:text-indigo-300 transition-all" />
          </motion.a>

          {/* Punchy Confident Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
            className="font-display text-4xl sm:text-6xl md:text-[4.25rem] font-bold tracking-[-0.035em] text-white max-w-4xl leading-[1.06]"
          >
            Code together. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-200 to-indigo-300">
              Without the friction.
            </span>
          </motion.h1>

          {/* Calm, Relaxed Subtext */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: "easeOut" }}
            className="mt-6 text-base sm:text-lg text-zinc-400 max-w-2xl leading-relaxed font-sans"
          >
            A calm, real-time cloud IDE where engineering teams write, review inline, and execute code inside isolated micro-VMs—with zero merge conflicts.
          </motion.p>

          {/* Dual Call-to-Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24, ease: "easeOut" }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
          >
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-white text-zinc-950 px-6 py-3 font-sans text-sm font-semibold transition-all hover:bg-zinc-200 hover:shadow-[0_0_30px_rgba(255,255,255,0.25)] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              <span>Start coding together</span>
              <ArrowRight size={15} />
            </Link>

            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-6 py-3 font-sans text-sm font-medium text-zinc-200 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-colors hover:border-white/20 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-indigo-400 focus-visible:outline-offset-2"
            >
              <span>Explore how it works</span>
              <ChevronDown size={14} className="text-zinc-400" />
            </a>
          </motion.div>

          {/* Subtle Trust / Spec Micro-cues */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.32 }}
            className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-mono text-zinc-500"
          >
            <span className="inline-flex items-center gap-1.5">
              <Zap size={12} className="text-indigo-400" />
              <span>Zero local setup</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Terminal size={12} className="text-emerald-400" />
              <span>10+ cloud runtimes</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={12} className="text-zinc-400" />
              <span>IndexedDB crash recovery</span>
            </span>
          </motion.div>
        </div>

        {/* Live Interactive Multiplayer Workbench */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.35, ease: "easeOut" }}
          className="mt-12 sm:mt-16"
        >
          <MultiplayerMockEditor />
        </motion.div>
      </div>
    </section>
  );
}
