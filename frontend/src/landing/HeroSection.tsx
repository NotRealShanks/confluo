import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Sparkles, ChevronDown, ShieldCheck, Zap, Terminal, Bot } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { MultiplayerMockEditor } from "./MultiplayerMockEditor";
import { handleSmoothAnchorClick } from "../utils/smoothScroll";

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
    <section className="relative overflow-hidden bg-white pt-14 pb-20 sm:pt-20 sm:pb-24">
      {/* Fly.io-inspired soft lavender, cloud pink & warm cream atmospheric washes */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[1080px] h-[520px] rounded-full bg-[radial-gradient(ellipse_at_35%_35%,rgba(186,197,255,0.42),rgba(243,162,194,0.22)_46%,rgba(244,246,235,0.35)_72%,transparent_88%)] blur-3xl -z-0"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header Pitch Block */}
        <div className="flex flex-col items-center text-center">
          {/* Announcement Link */}
          <motion.a
            href="#sandbox"
            onClick={handleSmoothAnchorClick("sandbox")}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="confluo-press group inline-flex items-center gap-2 rounded-full border border-[#d5cfef] bg-[#f4f3fb]/90 px-3.5 py-1 text-xs text-[#514969] mb-8 backdrop-blur-sm hover:border-[#7c3aed]/50 hover:bg-[#ece9fd]"
          >
            <Sparkles size={12} className="text-[#7c3aed]" />
            <span className="font-semibold text-[#191034]">Confluo 2.0</span>
            <span className="text-[#a39ac1]">•</span>
            <span className="text-[#686082] group-hover:text-[#191034] transition-colors">
              Multiplayer CRDT + E2B Cloud Sandboxes
            </span>
            <ArrowRight size={11} className="text-[#7c3aed] group-hover:translate-x-0.5 transition-all" />
          </motion.a>

          {/* Editorial Serif Headline (Fraunces, medium weight like Fly.io's Mackinac) */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="font-display text-4xl sm:text-6xl md:text-[4.5rem] font-medium tracking-[-0.025em] text-[#191034] max-w-5xl leading-[1.03] w-full flex flex-col items-center"
          >
            <span className="block">{HERO_LINE_1}</span>

            <span className="relative mt-1 sm:mt-1.5 flex w-full min-h-[1.2em] items-center justify-center overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={activeLine2}
                  initial={{ opacity: 0, y: "42%", filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: "0%", filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: "-42%", filter: "blur(6px)" }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="confluo-headline-shimmer inline-block pb-[0.08em] text-transparent bg-clip-text"
                >
                  {activeLine2}
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.h1>

          {/* Calm, Airy Subtext */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: "easeOut" }}
            className="mt-6 text-base sm:text-[1.15rem] text-[#686082] max-w-2xl leading-relaxed font-sans"
          >
            A calm, real-time cloud IDE where engineering teams write, review inline, and execute code inside isolated micro-VMs—with zero merge conflicts.
          </motion.p>

          {/* Dual Call-to-Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24, ease: "easeOut" }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <Link
              to="/signup"
              className="confluo-press group inline-flex items-center gap-2 rounded-lg bg-[#7c3aed] text-white px-6 py-3 font-sans text-sm font-semibold hover:bg-[#6d28d9] shadow-[0_2px_4px_rgba(25,16,52,0.12),0_10px_24px_rgba(124,58,237,0.28)] focus-visible:outline-2 focus-visible:outline-[#7c3aed] focus-visible:outline-offset-2"
            >
              <span>Start coding together</span>
              <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>

            <a
              href="#how-it-works"
              onClick={handleSmoothAnchorClick("how-it-works")}
              className="confluo-press group inline-flex items-center gap-2 rounded-lg border border-[#d5cfef] bg-white px-6 py-3 font-sans text-sm font-medium text-[#191034] shadow-[0_1px_2px_rgba(25,16,52,0.04)] hover:border-[#7c3aed]/50 hover:bg-[#f4f3fb] focus-visible:outline-2 focus-visible:outline-[#7c3aed] focus-visible:outline-offset-2"
            >
              <span>Explore how it works</span>
              <ChevronDown size={14} className="text-[#686082] transition-transform duration-200 group-hover:translate-y-0.5" />
            </a>
          </motion.div>
        </div>

        {/* Subtle Trust Micro-cues */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.32 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-mono text-[#686082]"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d5cfef] bg-[#f4f3fb] px-2.5 py-0.5 text-[#514969]">
            <Bot size={12} className="text-[#7c3aed]" />
            <span>Click line 6 below to test Vesper sync guard</span>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <Zap size={12} className="text-[#7c3aed]" />
            <span>Zero local setup</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Terminal size={12} className="text-[#10b981]" />
            <span>10+ cloud runtimes</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={12} className="text-[#686082]" />
            <span>IndexedDB crash recovery</span>
          </span>
        </motion.div>

        {/* Live Interactive Multiplayer Workbench (Deep Plum Contrast Block) */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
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
