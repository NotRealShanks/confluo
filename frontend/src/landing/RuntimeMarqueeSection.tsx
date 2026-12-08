import { motion } from "motion/react";

const ECOSYSTEM_ITEMS = [
  "TypeScript",
  "Python 3.12",
  "Rust",
  "Go",
  "C++20",
  "Java 25",
  "Yjs CRDT",
  "Liveblocks",
  "Monaco Editor",
  "E2B Micro-VMs",
];

export function RuntimeMarqueeSection() {
  return (
    <section
      aria-label="Supported languages and infrastructure"
      className="relative border-t border-white/[0.06] bg-[#070709]/80 py-10"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <p className="text-center font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
          Powered by battle-tested runtimes &amp; real-time infrastructure
        </p>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 sm:gap-x-10"
        >
          {ECOSYSTEM_ITEMS.map((item) => (
            <span
              key={item}
              className="font-mono text-xs sm:text-sm font-medium text-zinc-500 hover:text-zinc-200 transition-colors select-none"
            >
              {item}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
