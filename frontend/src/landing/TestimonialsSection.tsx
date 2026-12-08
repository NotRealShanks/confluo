import { motion } from "motion/react";
import { Quote } from "lucide-react";

const TESTIMONIALS = [
  {
    quote:
      "We moved our entire technical interview and pair-programming loop to Confluo. Candidates open a link and run C++ or Python in an isolated micro-VM in under a second.",
    author: "Aarav Mehta",
    role: "Staff Systems Engineer",
    highlight: "0s local setup",
  },
  {
    quote:
      "Having inline gutter review threads right next to live Yjs cursors eliminated half of our back-and-forth Slack messages during sprint crunch.",
    author: "Elena Rostova",
    role: "Lead Frontend Architect",
    highlight: "3.4x faster reviews",
  },
  {
    quote:
      "IndexedDB draft recovery saved our team when hotel Wi-Fi dropped mid-refactor. Everything synced cleanly the moment we reconnected.",
    author: "Marcus Chen",
    role: "Distributed Systems Lead",
    highlight: "Zero lost edits",
  },
];

export function TestimonialsSection() {
  return (
    <section className="relative py-20 sm:py-24 border-t border-white/[0.06]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-mono font-medium text-indigo-400 uppercase tracking-wider">
            Built for Teams
          </span>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Loved by engineers who ship together
          </h2>
          <p className="mt-4 text-base text-zinc-400 font-sans leading-relaxed">
            From live technical interviews to distributed pair-programming and rapid prototyping.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item, idx) => (
            <motion.figure
              key={item.author}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: idx * 0.1, ease: "easeOut" }}
              className="rounded-2xl border border-white/[0.08] bg-[#0d0e12]/90 p-7 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Quote size={16} className="text-indigo-400/80" />
                  <span className="rounded-full border border-indigo-400/20 bg-indigo-500/10 px-2.5 py-0.5 font-mono text-[10px] text-indigo-300">
                    {item.highlight}
                  </span>
                </div>
                <blockquote className="text-sm text-zinc-300 leading-relaxed font-sans">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              <figcaption className="mt-6 pt-4 border-t border-white/[0.06] flex items-center justify-between">
                <div>
                  <div className="font-display text-sm font-semibold text-white">{item.author}</div>
                  <div className="font-mono text-[11px] text-zinc-500">{item.role}</div>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
