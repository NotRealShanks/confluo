import { AnimatePresence, motion } from "motion/react";

interface HeroReflectionStageProps {
  line1: string;
  line2: string;
}

/**
 * Obsidian glossy reflection stage inspired by Liveblocks' hero:
 * deep-blurred perspective reflection of the live auto-rotating headline with
 * flowing specular light waves sweeping across a dark-glass beveled prism.
 */
export function HeroReflectionStage({ line1, line2 }: HeroReflectionStageProps) {
  return (
    <div
      data-testid="hero-reflection"
      aria-hidden="true"
      className="relative mx-auto mt-6 sm:mt-10 h-[185px] sm:h-[260px] w-full max-w-5xl overflow-hidden select-none pointer-events-none"
    >
      {/* Flowing ambient obsidian & violet liquid caustics */}
      <div
        className="confluo-reflection-flow absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] sm:w-[820px] h-[170px] sm:h-[240px] rounded-full blur-3xl opacity-80"
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(124,58,237,0.28) 0%, rgba(79,70,229,0.12) 42%, rgba(255,255,255,0.03) 62%, transparent 78%)",
        }}
      />

      {/* Mirrored live hero text + ghost CTA silhouettes softened with depth blur */}
      <div className="confluo-hero-mirror-mask absolute inset-0 flex items-center justify-center opacity-[0.3]">
        <div className="confluo-hero-mirror-plane flex flex-col items-center text-center blur-[6px] sm:blur-[9px] px-4">
          {/* Reflected CTA ghost outline */}
          <div className="mb-3 flex items-center gap-3 opacity-35">
            <span className="h-5 w-28 sm:w-36 rounded-full bg-white/60" />
            <span className="h-5 w-24 sm:w-32 rounded-full border border-white/25 bg-white/10" />
          </div>

          {/* Reflected live headline synced with the auto-rotating phrase above */}
          <div className="font-display text-4xl sm:text-6xl md:text-[4.25rem] font-bold tracking-[-0.035em] leading-[1.08] text-white/80 max-w-5xl">
            <div className="whitespace-nowrap">{line1}</div>
            <div className="relative mt-1 flex min-h-[1.24em] items-center justify-center overflow-hidden text-indigo-200/80">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={line2}
                  initial={{ opacity: 0, y: "36%" }}
                  animate={{ opacity: 1, y: "0%" }}
                  exit={{ opacity: 0, y: "-36%" }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-block"
                >
                  {line2}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Liquid specular sheen sweeping slowly over the obsidian mirror surface */}
      <div className="confluo-hero-mirror-mask absolute inset-0 overflow-hidden">
        <div
          className="confluo-reflection-sheen absolute inset-y-0 w-1/2"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(167,139,250,0.08) 45%, rgba(255,255,255,0.09) 52%, rgba(99,102,241,0.06) 60%, transparent 100%)",
          }}
        />
      </div>

      {/* Centered 3D Dark-Glass Beveled Confluo Prism Sculpture */}
      <div className="relative z-10 flex h-full items-center justify-center">
        <div className="relative">
          {/* Ambient violet underglow hugging the lower glass bevel */}
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 h-12 w-28 sm:w-40 rounded-full blur-2xl bg-violet-600/35 opacity-80" />

          <svg
            viewBox="0 0 220 190"
            className="h-[132px] w-[152px] sm:h-[182px] sm:w-[210px] drop-shadow-[0_28px_46px_rgba(0,0,0,0.95)]"
            fill="none"
          >
            <defs>
              <linearGradient id="confluo-prism-top" x1="36" y1="18" x2="184" y2="112" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#32323d" stopOpacity="0.82" />
                <stop offset="50%" stopColor="#14141b" stopOpacity="0.76" />
                <stop offset="100%" stopColor="#07070a" stopOpacity="0.88" />
              </linearGradient>
              <linearGradient id="confluo-prism-bottom" x1="40" y1="84" x2="178" y2="176" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#262631" stopOpacity="0.82" />
                <stop offset="60%" stopColor="#101017" stopOpacity="0.86" />
                <stop offset="100%" stopColor="#1f1735" stopOpacity="0.92" />
              </linearGradient>
              <linearGradient id="confluo-prism-rim" x1="36" y1="18" x2="180" y2="168" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="rgba(255,255,255,0.62)" />
                <stop offset="45%" stopColor="rgba(255,255,255,0.18)" />
                <stop offset="100%" stopColor="rgba(167,139,250,0.58)" />
              </linearGradient>
              <linearGradient id="confluo-prism-bevel" x1="56" y1="24" x2="152" y2="104" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.01)" />
              </linearGradient>
            </defs>

            {/* Upper Smoked-Glass Chevron Wing */}
            <path
              d="M52 24 L176 62 L134 102 L78 84 L52 24 Z"
              fill="url(#confluo-prism-top)"
              stroke="url(#confluo-prism-rim)"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path
              d="M56 26 L168 62 L144 74 L68 48 Z"
              fill="url(#confluo-prism-bevel)"
            />
            {/* Upper Wing Glass Extrusion Side */}
            <path
              d="M176 62 L182 70 L140 110 L134 102 Z"
              fill="#09090e"
              fillOpacity="0.88"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />

            {/* Lower Interlocked Obsidian-Glass Chevron Wing */}
            <path
              d="M42 74 L160 112 L114 166 L76 152 L106 118 L42 96 Z"
              fill="url(#confluo-prism-bottom)"
              stroke="url(#confluo-prism-rim)"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path
              d="M46 77 L152 111 L136 122 L54 92 Z"
              fill="rgba(255,255,255,0.06)"
            />
            {/* Lower Wing Glass Extrusion + Subtle Violet Specular Rim */}
            <path
              d="M160 112 L166 120 L120 174 L114 166 Z"
              fill="#0c0a14"
              fillOpacity="0.9"
              stroke="rgba(167,139,250,0.45)"
              strokeWidth="1"
              strokeLinejoin="round"
            />

            {/* Razor Specular Top Edge */}
            <line
              x1="52"
              y1="24"
              x2="176"
              y2="62"
              stroke="rgba(255,255,255,0.58)"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Smooth obsidian fade into the Hero bottom edge */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#08080a] via-[#08080a]/70 to-transparent" />
    </div>
  );
}
