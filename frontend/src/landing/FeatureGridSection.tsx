import {
  Zap,
  ShieldCheck,
  Cpu,
  MessageSquareQuote,
  Terminal,
  HardDriveDownload,
  Copy,
  CheckCircle2,
} from "lucide-react";
import { motion } from "motion/react";

export function FeatureGridSection() {
  return (
    <section id="features" className="relative py-20 sm:py-28 border-t border-white/[0.06]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-mono font-medium text-indigo-400 uppercase tracking-wider">
            Capabilities
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Designed for engineering velocity
          </h2>
          <p className="mt-4 text-base text-zinc-400 font-sans leading-relaxed">
            Everything your team needs to pair-program, review code inline, and execute in isolated cloud sandboxes—without leaving the browser.
          </p>
        </div>

        {/* Asymmetric Bento Grid (Linear / Vercel style) */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-5 sm:gap-6">
          {/* Card 1: Wide (4 cols) - Conflict-Free Multiplayer CRDT */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="md:col-span-4 group relative rounded-2xl border border-white/[0.08] bg-[#0d0e12]/90 p-7 sm:p-8 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-all duration-300 hover:border-white/20 hover:bg-[#121319] flex flex-col justify-between overflow-hidden"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-indigo-300 group-hover:border-indigo-400/40 group-hover:bg-indigo-500/10 transition-colors">
                  <Zap size={18} />
                </div>
                <span className="font-mono text-xs text-indigo-400/90 font-medium tracking-wide">
                  Real-Time Sync
                </span>
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold text-white tracking-tight">
                Conflict-Free Multiplayer CRDT
              </h3>
              <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed font-sans max-w-xl">
                Backed by Yjs and Liveblocks WebSocket mesh. Experience zero merge conflicts, synchronized cursor awareness, and follow-mode navigation with immediate local feedback.
              </p>
            </div>

            {/* Embedded Mini UI Preview */}
            <div className="mt-7 rounded-xl border border-white/[0.07] bg-[#08090c] p-4 font-mono text-xs space-y-2">
              <div className="flex items-center justify-between text-[11px] text-zinc-500 pb-2 border-b border-white/[0.05]">
                <span>workspace/consensus.ts</span>
                <span className="text-emerald-400">● 3 peers synced (&lt;5ms)</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-300">
                <span className="text-zinc-600">12</span>
                <span>const quorum = await cluster.</span>
                <span className="inline-flex items-center gap-1 rounded bg-indigo-500/20 border border-indigo-400/40 px-1.5 py-0.5 text-[10px] text-indigo-200">
                  Elena
                </span>
                <span className="text-amber-300">electLeader()</span>
                <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 border border-emerald-400/40 px-1.5 py-0.5 text-[10px] text-emerald-200">
                  Alex
                </span>
              </div>
            </div>
          </motion.div>

          {/* Card 2: Narrow (2 cols) - Hardware-Isolated E2B Sandboxes */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
            className="md:col-span-2 group relative rounded-2xl border border-white/[0.08] bg-[#0d0e12]/90 p-7 sm:p-8 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-all duration-300 hover:border-white/20 hover:bg-[#121319] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-emerald-300 group-hover:border-emerald-400/40 group-hover:bg-emerald-500/10 transition-colors">
                  <Cpu size={18} />
                </div>
                <span className="font-mono text-xs text-emerald-400/90 font-medium">
                  Cloud Runtime
                </span>
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold text-white tracking-tight">
                Hardware-Isolated E2B Sandboxes
              </h3>
              <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed font-sans">
                Execute C++, Python, Rust, Go, TypeScript, and Java inside dedicated cloud micro-VMs.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-1.5 font-mono text-[10px]">
              {["PY 3.12", "TS", "RUST", "GO", "C++20", "JAVA 25"].map((lang) => (
                <span
                  key={lang}
                  className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-zinc-300"
                >
                  {lang}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Card 3: 2 cols - Inline Gutter Discussions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.12, ease: "easeOut" }}
            className="md:col-span-2 group relative rounded-2xl border border-white/[0.08] bg-[#0d0e12]/90 p-7 sm:p-8 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-all duration-300 hover:border-white/20 hover:bg-[#121319] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-indigo-300 group-hover:border-indigo-400/40 group-hover:bg-indigo-500/10 transition-colors">
                  <MessageSquareQuote size={18} />
                </div>
                <span className="font-mono text-xs text-indigo-400/90 font-medium">
                  Contextual Review
                </span>
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold text-white tracking-tight">
                Inline Gutter Discussions
              </h3>
              <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed font-sans">
                Anchor review threads directly to Monaco gutter lines. Pin suggestions and resolve discussions without switching apps.
              </p>
            </div>

            <div className="mt-6 rounded-xl border border-indigo-500/25 bg-[#121420] p-3 text-xs">
              <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 mb-1">
                <span>Line 42 • @elena</span>
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 size={10} /> Resolved
                </span>
              </div>
              <p className="text-zinc-300 text-[11px]">
                &ldquo;Switched to batched Yjs updates here.&rdquo;
              </p>
            </div>
          </motion.div>

          {/* Card 4: 2 cols - Integrated Terminal & Live Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.16, ease: "easeOut" }}
            className="md:col-span-2 group relative rounded-2xl border border-white/[0.08] bg-[#0d0e12]/90 p-7 sm:p-8 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-all duration-300 hover:border-white/20 hover:bg-[#121319] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-200 group-hover:border-white/30 transition-colors">
                  <Terminal size={18} />
                </div>
                <span className="font-mono text-xs text-zinc-400 font-medium">
                  Shell &amp; DOM
                </span>
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold text-white tracking-tight">
                Terminal &amp; Live Browser Preview
              </h3>
              <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed font-sans">
                Multi-tab VS Code-style virtual terminal paired with a sandboxed HTML/CSS/JS live preview iframe.
              </p>
            </div>

            <div className="mt-6 rounded-xl border border-white/[0.07] bg-[#08090c] p-3 font-mono text-[11px] text-zinc-400">
              <div className="text-zinc-300">$ g++ main.cpp -O2 &amp;&amp; ./a.out</div>
              <div className="text-emerald-400 mt-1">✓ Compiled &amp; exited (0) in 410ms</div>
            </div>
          </motion.div>

          {/* Card 5: 2 cols - Crash-Resilient Auto-Recovery */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
            className="md:col-span-2 group relative rounded-2xl border border-white/[0.08] bg-[#0d0e12]/90 p-7 sm:p-8 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-all duration-300 hover:border-white/20 hover:bg-[#121319] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-amber-300 group-hover:border-amber-400/40 group-hover:bg-amber-500/10 transition-colors">
                  <HardDriveDownload size={18} />
                </div>
                <span className="font-mono text-xs text-amber-300/90 font-medium">
                  Auto-Recovery
                </span>
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold text-white tracking-tight">
                Crash-Resilient Draft Persistence
              </h3>
              <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed font-sans">
                Client-side IndexedDB snapshots paired with backend draft recovery protect every keystroke across network drops.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#08090c] px-3 py-2.5 font-mono text-[11px]">
              <span className="text-zinc-400">IndexedDB Snapshot</span>
              <span className="text-emerald-400">0 bytes lost</span>
            </div>
          </motion.div>

          {/* Card 6: Wide (6 cols or 4? Wait: 4+2 = 6, 2+2+2 = 6, so let's make Card 6 full-width or 6 cols! Let's check: 4+2=6 (row 1), 2+2+2=6 (row 2), Card 6 full-width 6 cols (row 3)!) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.24, ease: "easeOut" }}
            className="md:col-span-6 group relative rounded-2xl border border-white/[0.08] bg-[#0d0e12]/90 p-7 sm:p-8 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-all duration-300 hover:border-white/20 hover:bg-[#121319] flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            <div className="max-w-xl">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-indigo-300 group-hover:border-indigo-400/40 group-hover:bg-indigo-500/10 transition-colors">
                  <ShieldCheck size={18} />
                </div>
                <span className="font-mono text-xs text-indigo-400/90 font-medium tracking-wide">
                  Access &amp; Security
                </span>
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-white tracking-tight">
                Granular Roles &amp; Guest Links
              </h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed font-sans">
                Manage project rosters with strict Owner, Editor, and Viewer privileges. Generate time-limited, cryptographic share links for friction-free guest code reviews.
              </p>
            </div>

            <div className="shrink-0 w-full md:w-auto md:min-w-[260px] rounded-xl border border-white/[0.08] bg-[#08090c] p-4 font-mono text-xs space-y-2.5">
              <div className="flex items-center justify-between gap-4">
                <span className="text-zinc-300">Role Permissions</span>
                <div className="flex items-center gap-1 text-[10px]">
                  <span className="rounded bg-white text-black px-1.5 py-0.5 font-semibold">OWNER</span>
                  <span className="rounded border border-white/15 px-1.5 py-0.5 text-zinc-300">EDITOR</span>
                  <span className="rounded border border-white/15 px-1.5 py-0.5 text-zinc-400">VIEWER</span>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-1.5 text-[11px] text-zinc-400">
                <span className="truncate">confluo.dev/share/8f92c…</span>
                <Copy size={12} className="text-indigo-400 shrink-0 ml-2" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
