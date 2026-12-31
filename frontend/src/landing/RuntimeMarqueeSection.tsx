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
      className="relative border-y border-[#e4e7d4] bg-[#f4f6eb] py-10"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <p className="text-center font-mono text-[11px] uppercase tracking-[0.18em] text-[#686082]">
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
              className="font-mono text-xs sm:text-sm font-medium text-[#514969] hover:text-[#7c3aed] transition-colors select-none"
            >
              {item}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
