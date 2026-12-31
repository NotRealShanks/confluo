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
    <section id="features" className="relative py-20 sm:py-28 border-t border-[#e4dff5] bg-[#f4f3fb]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-mono font-semibold text-[#7c3aed] uppercase tracking-[0.16em]">
            Capabilities
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-medium tracking-[-0.025em] text-[#191034]">
            Designed for engineering velocity
          </h2>
          <p className="mt-4 text-base text-[#686082] font-sans leading-relaxed">
            Everything your team needs to pair-program, review code inline, and execute in isolated cloud sandboxes—without leaving the browser.
          </p>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-5 sm:gap-6">
          {/* Card 1: Wide (4 cols) - Conflict-Free Multiplayer CRDT */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="md:col-span-4 group relative rounded-2xl border border-[#d5cfef] bg-white p-7 sm:p-8 shadow-[0_2px_10px_rgba(25,16,52,0.03)] transition-all duration-300 hover:border-[#7c3aed]/50 hover:shadow-[0_18px_40px_-18px_rgba(25,16,52,0.16)] flex flex-col justify-between overflow-hidden"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#d5cfef] bg-[#f4f3fb] text-[#7c3aed] group-hover:bg-[#7c3aed] group-hover:text-white transition-colors">
                  <Zap size={18} />
                </div>
                <span className="font-mono text-xs text-[#7c3aed] font-medium tracking-wide">
                  Real-Time Sync
                </span>
              </div>
              <h3 className="mt-5 font-display text-2xl font-medium text-[#191034] tracking-[-0.02em]">
                Conflict-Free Multiplayer CRDT
              </h3>
              <p className="mt-2.5 text-[15px] text-[#686082] leading-relaxed font-sans max-w-xl">
                Backed by Yjs and Liveblocks WebSocket mesh. Experience zero merge conflicts, synchronized cursor awareness, and follow-mode navigation with immediate local feedback.
              </p>
            </div>

            {/* Embedded Deep Plum Mini Preview */}
            <div className="mt-7 rounded-xl border border-[#2d2152] bg-[#191034] p-4 font-mono text-xs space-y-2 shadow-inner">
              <div className="flex items-center justify-between text-[11px] text-[#a39ac1] pb-2 border-b border-white/10">
                <span>workspace/consensus.ts</span>
                <span className="text-[#6ee7b7]">● 3 peers synced (&lt;5ms)</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[#f4f3fb]">
                <span className="text-[#686082]">12</span>
                <span>const quorum = await cluster.</span>
                <span className="inline-flex items-center gap-1 rounded bg-[#7c3aed]/35 border border-[#a78bfa]/50 px-1.5 py-0.5 text-[10px] text-[#ede9fe]">
                  Elena
                </span>
                <span className="text-[#fde68a]">electLeader()</span>
                <span className="inline-flex items-center gap-1 rounded bg-[#10b981]/25 border border-[#6ee7b7]/50 px-1.5 py-0.5 text-[10px] text-[#a7f3d0]">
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
            className="md:col-span-2 group relative rounded-2xl border border-[#d5cfef] bg-white p-7 sm:p-8 shadow-[0_2px_10px_rgba(25,16,52,0.03)] transition-all duration-300 hover:border-[#7c3aed]/50 hover:shadow-[0_18px_40px_-18px_rgba(25,16,52,0.16)] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#d1fae5] bg-[#ecfdf5] text-[#059669] group-hover:bg-[#059669] group-hover:text-white transition-colors">
                  <Cpu size={18} />
                </div>
                <span className="font-mono text-xs text-[#059669] font-medium">
                  Cloud Runtime
                </span>
              </div>
              <h3 className="mt-5 font-display text-2xl font-medium text-[#191034] tracking-[-0.02em]">
                Hardware-Isolated E2B Sandboxes
              </h3>
              <p className="mt-2.5 text-[15px] text-[#686082] leading-relaxed font-sans">
                Execute C++, Python, Rust, Go, TypeScript, and Java inside dedicated cloud micro-VMs.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-1.5 font-mono text-[10px]">
              {["PY 3.12", "TS", "RUST", "GO", "C++20", "JAVA 25"].map((lang) => (
                <span
                  key={lang}
                  className="rounded-md border border-[#d5cfef] bg-[#f4f3fb] px-2 py-1 text-[#514969] font-medium"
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
            className="md:col-span-2 group relative rounded-2xl border border-[#d5cfef] bg-white p-7 sm:p-8 shadow-[0_2px_10px_rgba(25,16,52,0.03)] transition-all duration-300 hover:border-[#7c3aed]/50 hover:shadow-[0_18px_40px_-18px_rgba(25,16,52,0.16)] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#d5cfef] bg-[#f4f3fb] text-[#7c3aed] group-hover:bg-[#7c3aed] group-hover:text-white transition-colors">
                  <MessageSquareQuote size={18} />
                </div>
                <span className="font-mono text-xs text-[#7c3aed] font-medium">
                  Contextual Review
                </span>
              </div>
              <h3 className="mt-5 font-display text-2xl font-medium text-[#191034] tracking-[-0.02em]">
                Inline Gutter Discussions
              </h3>
              <p className="mt-2.5 text-[15px] text-[#686082] leading-relaxed font-sans">
                Anchor review threads directly to Monaco gutter lines. Pin suggestions and resolve discussions without switching apps.
              </p>
            </div>

            <div className="mt-6 rounded-xl border border-[#d5cfef] bg-[#f4f3fb] p-3 text-xs">
              <div className="flex items-center justify-between text-[10px] font-mono text-[#686082] mb-1">
                <span>Line 42 • @elena</span>
                <span className="inline-flex items-center gap-1 text-[#059669] font-semibold">
                  <CheckCircle2 size={10} /> Resolved
                </span>
              </div>
              <p className="text-[#191034] text-[12px]">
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
            className="md:col-span-2 group relative rounded-2xl border border-[#d5cfef] bg-white p-7 sm:p-8 shadow-[0_2px_10px_rgba(25,16,52,0.03)] transition-all duration-300 hover:border-[#7c3aed]/50 hover:shadow-[0_18px_40px_-18px_rgba(25,16,52,0.16)] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#d5cfef] bg-[#f4f3fb] text-[#191034] group-hover:bg-[#191034] group-hover:text-white transition-colors">
                  <Terminal size={18} />
                </div>
                <span className="font-mono text-xs text-[#686082] font-medium">
                  Shell &amp; DOM
                </span>
              </div>
              <h3 className="mt-5 font-display text-2xl font-medium text-[#191034] tracking-[-0.02em]">
                Terminal &amp; Live Browser Preview
              </h3>
              <p className="mt-2.5 text-[15px] text-[#686082] leading-relaxed font-sans">
                Multi-tab VS Code-style virtual terminal paired with a sandboxed HTML/CSS/JS live preview iframe.
              </p>
            </div>

            <div className="mt-6 rounded-xl bg-[#191034] p-3 font-mono text-[11px] text-[#c4b5fd]">
              <div className="text-white">$ g++ main.cpp -O2 &amp;&amp; ./a.out</div>
              <div className="text-[#6ee7b7] mt-1">✓ Compiled &amp; exited (0) in 410ms</div>
            </div>
          </motion.div>

          {/* Card 5: 2 cols - Crash-Resilient Auto-Recovery */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
            className="md:col-span-2 group relative rounded-2xl border border-[#d5cfef] bg-white p-7 sm:p-8 shadow-[0_2px_10px_rgba(25,16,52,0.03)] transition-all duration-300 hover:border-[#7c3aed]/50 hover:shadow-[0_18px_40px_-18px_rgba(25,16,52,0.16)] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#fde68a] bg-[#fefce8] text-[#b45309] group-hover:bg-[#d97706] group-hover:text-white transition-colors">
                  <HardDriveDownload size={18} />
                </div>
                <span className="font-mono text-xs text-[#b45309] font-medium">
                  Auto-Recovery
                </span>
              </div>
              <h3 className="mt-5 font-display text-2xl font-medium text-[#191034] tracking-[-0.02em]">
                Crash-Resilient Draft Persistence
              </h3>
              <p className="mt-2.5 text-[15px] text-[#686082] leading-relaxed font-sans">
                Client-side IndexedDB snapshots paired with backend draft recovery protect every keystroke across network drops.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between rounded-xl border border-[#e4e7d4] bg-[#f4f6eb] px-3 py-2.5 font-mono text-[11px]">
              <span className="text-[#514969]">IndexedDB Snapshot</span>
              <span className="text-[#059669] font-semibold">0 bytes lost</span>
            </div>
          </motion.div>

          {/* Card 6: Wide (6 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.24, ease: "easeOut" }}
            className="md:col-span-6 group relative rounded-2xl border border-[#d5cfef] bg-white p-7 sm:p-8 shadow-[0_2px_10px_rgba(25,16,52,0.03)] transition-all duration-300 hover:border-[#7c3aed]/50 hover:shadow-[0_18px_40px_-18px_rgba(25,16,52,0.16)] flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            <div className="max-w-xl">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#d5cfef] bg-[#f4f3fb] text-[#7c3aed] group-hover:bg-[#7c3aed] group-hover:text-white transition-colors">
                  <ShieldCheck size={18} />
                </div>
                <span className="font-mono text-xs text-[#7c3aed] font-medium tracking-wide">
                  Access &amp; Security
                </span>
              </div>
              <h3 className="mt-4 font-display text-2xl font-medium text-[#191034] tracking-[-0.02em]">
                Granular Roles &amp; Guest Links
              </h3>
              <p className="mt-2 text-[15px] text-[#686082] leading-relaxed font-sans">
                Manage project rosters with strict Owner, Editor, and Viewer privileges. Generate time-limited, cryptographic share links for friction-free guest code reviews.
              </p>
            </div>

            <div className="shrink-0 w-full md:w-auto md:min-w-[270px] rounded-xl border border-[#d5cfef] bg-[#f4f3fb] p-4 font-mono text-xs space-y-2.5">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#191034] font-medium">Role Permissions</span>
                <div className="flex items-center gap-1 text-[10px]">
                  <span className="rounded bg-[#191034] text-white px-1.5 py-0.5 font-semibold">OWNER</span>
                  <span className="rounded border border-[#d5cfef] bg-white px-1.5 py-0.5 text-[#514969]">EDITOR</span>
                  <span className="rounded border border-[#d5cfef] bg-white px-1.5 py-0.5 text-[#847ba0]">VIEWER</span>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-[#d5cfef] bg-white px-2.5 py-1.5 text-[11px] text-[#514969]">
                <span className="truncate">confluo.dev/share/8f92c…</span>
                <Copy size={12} className="text-[#7c3aed] shrink-0 ml-2" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
