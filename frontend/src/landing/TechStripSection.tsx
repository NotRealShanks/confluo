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
    <section id="sandbox" className="relative py-20 sm:py-24 bg-[#191034] text-white overflow-hidden">
      <div
        className="pointer-events-none absolute -top-24 right-1/4 w-[520px] h-[280px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.35),transparent_70%)] blur-3xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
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
                <div className="flex items-center gap-2 text-[#c4b5fd] mb-2">
                  <Icon size={14} className="text-[#6ee7b7]" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em]">{stat.label}</span>
                </div>
                <span className="font-display text-3xl sm:text-4xl font-medium text-white tracking-[-0.02em]">
                  {stat.value}
                </span>
                <span className="mt-2 text-sm text-[#d5cfef]/85 font-sans leading-relaxed">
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

