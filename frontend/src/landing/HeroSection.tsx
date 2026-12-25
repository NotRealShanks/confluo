import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Sparkles, ChevronDown, ShieldCheck, Zap, Terminal, Bot } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { MultiplayerMockEditor } from "./MultiplayerMockEditor";
import { HeroReflectionStage } from "./HeroReflectionStage";

const HERO_LINE_1 = "Code together.";
const HERO_ROTATING_LINES = [
  "Without the friction.",
  "Without merge conflicts.",
  "In isolated sandboxes.",
  "With instant CRDT sync.",
  "From any browser.",
] as const;

const ROTATION_INTERVAL_MS = 3200;

export function HeroSection() {
  const [lineIndex, setLineIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (prefersReducedMotion || isPaused) {
      return;
    }

    const timer = setInterval(() => {
      setLineIndex((prev) => (prev + 1) % HERO_ROTATING_LINES.length);
    }, ROTATION_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [isPaused]);

  const activeLine2 = HERO_ROTATING_LINES[lineIndex];

  return (
    <section className="relative overflow-hidden pt-12 pb-20 sm:pt-18 sm:pb-28">
      {/* Architectural Grid & Ambient Spotlight Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_75%_55%_at_50%_15%,#000_55%,transparent_100%)]"
        aria-hidden="true"
      />
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[820px] h-[460px] bg-[radial-gradient(circle_at_50%_20%,rgba(124,58,237,0.2),rgba(16,185,129,0.05)_45%,transparent_70%)] pointer-events-none blur-3xl -z-10"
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
            className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 text-xs text-zinc-300 mb-8 backdrop-blur-md shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-colors hover:border-violet-400/40 hover:bg-white/[0.07]"
          >
            <Sparkles size={12} className="text-violet-400" />
            <span className="font-medium text-white">Confluo 2.0</span>
            <span className="text-zinc-600">•</span>
            <span className="text-zinc-400 group-hover:text-zinc-200 transition-colors">
              Multiplayer CRDT + E2B Cloud Sandboxes
            </span>
            <ArrowRight size={11} className="text-zinc-500 group-hover:translate-x-0.5 group-hover:text-violet-300 transition-all" />
          </motion.a>

          {/* Clean Editorial Headline with Masked Kinetic Auto-Rotating Phrase */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="font-display text-4xl sm:text-6xl md:text-[4.25rem] font-bold tracking-[-0.035em] text-white max-w-5xl leading-[1.08] w-full flex flex-col items-center"
          >
            <span className="block">{HERO_LINE_1}</span>

            <span className="relative mt-1 sm:mt-1.5 flex w-full min-h-[1.24em] items-center justify-center overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={activeLine2}
                  initial={{ opacity: 0, y: "42%", filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: "0%", filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: "-42%", filter: "blur(8px)" }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="confluo-headline-shimmer inline-block pb-[0.08em] text-transparent bg-clip-text"
                >
                  {activeLine2}
                </motion.span>
              </AnimatePresence>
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
        </div>

        {/* Obsidian Floor Reflection & 3D Dark-Glass Prism Stage */}
        <HeroReflectionStage line1={HERO_LINE_1} line2={activeLine2} />

        {/* Subtle Trust Micro-cues (placed calmly below the obsidian stage) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.32 }}
          className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-mono text-zinc-500"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-zinc-400">
            <Bot size={12} className="text-violet-400" />
            <span>Click line 6 below to test Vesper sync guard</span>
          </span>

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

        {/* Live Interactive Multiplayer Workbench */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.35, ease: "easeOut" }}
          className="mt-8 sm:mt-10"
        >
          <MultiplayerMockEditor />
        </motion.div>
      </div>
    </section>
  );
}
