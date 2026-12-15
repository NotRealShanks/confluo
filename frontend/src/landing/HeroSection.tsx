import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Sparkles, ChevronDown, ShieldCheck, Zap, Terminal, Bot } from "lucide-react";
import { motion } from "motion/react";
import { MultiplayerMockEditor } from "./MultiplayerMockEditor";
import { HeroReflectionStage } from "./HeroReflectionStage";
import { VesperHeadlineLine } from "./VesperHeadlineLine";
import { useVesperRevert } from "./useVesperRevert";

const HERO_LINE_1 = "Code together.";
const HERO_LINE_2 = "Without the friction.";
const LINE_2_RESTING_CARET = "Without ".length;

export function HeroSection() {
  const [editingLine, setEditingLine] = useState<1 | 2 | null>(null);
  const [lastActiveLine, setLastActiveLine] = useState<1 | 2>(2);

  const line1 = useVesperRevert({
    originalText: HERO_LINE_1,
    idleDelayMs: 750,
    stepMs: 36,
    defaultCaretIndex: HERO_LINE_1.length,
    onRevertStart: () => setEditingLine(null),
  });

  const line2 = useVesperRevert({
    originalText: HERO_LINE_2,
    idleDelayMs: 750,
    stepMs: 36,
    defaultCaretIndex: LINE_2_RESTING_CARET,
    onRevertStart: () => setEditingLine(null),
  });

  const vesperReverting = line1.isReverting || line2.isReverting;
  const anyWaiting = line1.phase === "waiting" || line2.phase === "waiting";
  const activeVesperLine: 1 | 2 = line1.isReverting
    ? 1
    : line2.isReverting
      ? 2
      : lastActiveLine === 1 && line1.isDirty
        ? 1
        : 2;

  const activeCaretIndex =
    activeVesperLine === 1 ? line1.caretIndex : line2.caretIndex;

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

          {/* Interactive Editable Headline with Liveblocks-inspired Vesper Bot Cursor */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
            className="font-display text-4xl sm:text-6xl md:text-[4.25rem] font-bold tracking-[-0.035em] text-white max-w-4xl leading-[1.12] w-full flex flex-col items-center"
          >
            <VesperHeadlineLine
              text={line1.text}
              phase={line1.phase}
              caretIndex={line1.caretIndex}
              highlightRange={line1.highlightRange}
              showVesperCaret={line1.isReverting || (lastActiveLine === 1 && line1.phase === "waiting" && editingLine !== 1)}
              isEditing={editingLine === 1}
              ariaLabel="Edit hero headline first line"
              onStartEdit={() => {
                line1.cancelTimers();
                setLastActiveLine(1);
                setEditingLine(1);
              }}
              onEndEdit={() => {
                setEditingLine((prev) => (prev === 1 ? null : prev));
                line1.nudgeRevert(280);
              }}
              onChange={(nextValue) => {
                setLastActiveLine(1);
                line1.handleUserChange(nextValue);
              }}
            />

            <VesperHeadlineLine
              text={line2.text}
              phase={line2.phase}
              caretIndex={line2.caretIndex}
              highlightRange={line2.highlightRange}
              showVesperCaret={
                line2.isReverting ||
                (!line1.isReverting && editingLine !== 2 && (activeVesperLine === 2 || !line1.isDirty))
              }
              isEditing={editingLine === 2}
              gradient
              ariaLabel="Edit hero headline second line"
              onStartEdit={() => {
                line2.cancelTimers();
                setLastActiveLine(2);
                setEditingLine(2);
              }}
              onEndEdit={() => {
                setEditingLine((prev) => (prev === 2 ? null : prev));
                line2.nudgeRevert(280);
              }}
              onChange={(nextValue) => {
                setLastActiveLine(2);
                line2.handleUserChange(nextValue);
              }}
            />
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

          {/* Interactive Bot Status & Trust Micro-cues */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.32 }}
            className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-mono text-zinc-500"
          >
            <span
              aria-live="polite"
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 transition-colors ${
                vesperReverting
                  ? "border-violet-400/50 bg-violet-500/15 text-violet-200"
                  : anyWaiting
                    ? "border-amber-400/40 bg-amber-500/10 text-amber-200"
                    : "border-white/10 bg-white/[0.03] text-zinc-400"
              }`}
            >
              <Bot size={12} className={vesperReverting ? "text-violet-300 animate-pulse" : "text-violet-400"} />
              <span>
                {vesperReverting
                  ? "Vesper spawned — restoring canonical sync"
                  : anyWaiting
                    ? "Edit detected — Vesper standing by…"
                    : "Click headline or code to edit — Vesper restores sync"}
              </span>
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
        </div>

        {/* Obsidian Floor Reflection & 3D Dark-Glass Prism Stage */}
        <HeroReflectionStage
          line1={line1.text}
          line2={line2.text}
          vesperLine={activeVesperLine}
          vesperCaretIndex={activeCaretIndex}
          vesperActive={vesperReverting}
        />

        {/* Live Interactive Multiplayer Workbench */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.35, ease: "easeOut" }}
          className="mt-6 sm:mt-8"
        >
          <MultiplayerMockEditor />
        </motion.div>
      </div>
    </section>
  );
}
