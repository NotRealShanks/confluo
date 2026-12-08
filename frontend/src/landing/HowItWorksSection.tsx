import { Share2, Users, Terminal } from "lucide-react";
import { motion } from "motion/react";

const STEPS = [
  {
    step: "01",
    title: "Create & Invite",
    description:
      "Launch a project from a language template or scratch. Share an instant cryptographic guest link or invite teammates by email.",
    icon: Share2,
    badge: "Instant Setup",
  },
  {
    step: "02",
    title: "Code in Sync",
    description:
      "Multiplayer editing powered by Yjs CRDT and Liveblocks. Watch cursors move, selections highlight, and lines update with zero merge conflicts.",
    icon: Users,
    badge: "Sub-ms Latency",
  },
  {
    step: "03",
    title: "Execute in Cloud",
    description:
      "Click Run to compile and run multi-language code inside isolated E2B hardware micro-VMs. Live stdout and stderr stream directly into your browser.",
    icon: Terminal,
    badge: "Hardware Isolation",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative py-20 sm:py-28 border-t border-white/[0.06]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-mono font-medium text-indigo-400 uppercase tracking-wider">
            Workflow
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            How it works
          </h2>
          <p className="mt-4 text-base text-zinc-400 font-sans leading-relaxed">
            From initial draft to sandboxed execution in three effortless steps. No local environments or configuration files required.
          </p>
        </div>

        {/* 3 Step Cards with Subtle Desktop Connector */}
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div
            className="hidden md:block absolute top-14 left-[16%] right-[16%] h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent pointer-events-none"
            aria-hidden="true"
          />

          {STEPS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.12, ease: "easeOut" }}
                className="group relative rounded-2xl border border-white/[0.08] bg-[#0d0e12]/90 p-7 sm:p-8 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] backdrop-blur-sm transition-all duration-300 hover:border-white/20 hover:bg-[#121319] hover:shadow-[0_12px_40px_rgba(0,0,0,0.6)]"
              >
                {/* Step Top: Number & Badge */}
                <div className="flex items-center justify-between pb-6 border-b border-white/[0.06]">
                  <span className="font-mono text-sm font-semibold text-zinc-500 group-hover:text-indigo-400 transition-colors">
                    {item.step}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-zinc-400">
                    {item.badge}
                  </span>
                </div>

                {/* Icon & Details */}
                <div className="mt-6">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-200 group-hover:border-indigo-400/40 group-hover:bg-indigo-500/10 group-hover:text-indigo-300 transition-all duration-300">
                    <Icon size={20} />
                  </div>

                  <h3 className="mt-5 font-display text-xl font-semibold text-white tracking-tight">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm text-zinc-400 leading-relaxed font-sans">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
