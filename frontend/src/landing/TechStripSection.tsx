import { Terminal, Shield, Zap, Lock } from "lucide-react";
import { motion } from "motion/react";

const STATS = [
  {
    icon: Zap,
    label: "CRDT Latency",
    value: "< 5ms",
    detail: "Sub-millisecond state convergence with Liveblocks Yjs mesh",
  },
  {
    icon: Terminal,
    label: "Languages Supported",
    value: "10+ Runtimes",
    detail: "Python, C++, Rust, Go, TypeScript, Java, and shell scripts",
  },
  {
    icon: Shield,
    label: "Cloud Sandboxes",
    value: "E2B Micro-VMs",
    detail: "Hardware-isolated compute environments with zero host exposure",
  },
  {
    icon: Lock,
    label: "Session Security",
    value: "Zero Storage Leak",
    detail: "Memory-only access tokens & HttpOnly refresh protection",
  },
];

export function TechStripSection() {
  return (
    <section id="sandbox" className="relative py-16 sm:py-20 border-t border-white/[0.06] bg-black/30">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
          {STATS.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.08, ease: "easeOut" }}
                className="flex flex-col"
              >
                <div className="flex items-center gap-2 text-zinc-500 mb-2">
                  <Icon size={14} className="text-indigo-400" />
                  <span className="font-mono text-xs uppercase tracking-wider">{stat.label}</span>
                </div>
                <span className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {stat.value}
                </span>
                <span className="mt-1 text-xs text-zinc-400 font-sans leading-relaxed">
                  {stat.detail}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

