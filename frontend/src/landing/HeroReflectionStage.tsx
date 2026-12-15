import type { ReactNode } from "react";

interface HeroReflectionStageProps {
  line1: string;
  line2: string;
  vesperLine: 1 | 2;
  vesperCaretIndex: number;
  vesperActive: boolean;
}

function renderMirroredLine(
  text: string,
  showCaretGlow: boolean,
  caretIndex: number,
  active: boolean,
): ReactNode {
  const safeIndex = Math.max(0, Math.min(text.length, caretIndex));
  if (!showCaretGlow) {
    return text || "\u00A0";
  }

  const before = text.slice(0, safeIndex);
  const after = text.slice(safeIndex);

  return (
    <>
      {before}
      <span className="relative inline-block w-0 align-baseline">
        <span
          className={`absolute -left-[2px] -top-[0.82em] bottom-[0.06em] w-[4px] rounded-full transition-all duration-150 ${
            active
              ? "bg-violet-300 shadow-[0_0_24px_rgba(167,139,250,0.95),0_0_48px_rgba(124,58,237,0.8)]"
              : "bg-violet-400/90 shadow-[0_0_18px_rgba(139,92,246,0.8)]"
          }`}
        />
        <span
          className={`absolute -left-2 -top-[1.05em] h-2.5 w-8 rounded-sm transition-opacity duration-150 ${
            active ? "bg-violet-500/80 opacity-95" : "bg-violet-500/60 opacity-75"
          }`}
        />
      </span>
      {after}
    </>
  );
}

/**
 * Obsidian glossy reflection stage inspired by Liveblocks' hero:
 * mirrors the live editable headline + Vesper cursor glow onto a dark reflective
 * floor underneath a dark-glass 3D beveled Confluo prism sculpture.
 */
export function HeroReflectionStage({
  line1,
  line2,
  vesperLine,
  vesperCaretIndex,
  vesperActive,
}: HeroReflectionStageProps) {
  return (
    <div
      data-testid="hero-reflection"
      aria-hidden="true"
      className="relative mx-auto mt-6 sm:mt-8 -mb-4 sm:-mb-6 h-[155px] sm:h-[220px] w-full max-w-5xl overflow-hidden select-none pointer-events-none"
    >
      {/* Obsidian horizon sheen + ambient floor diffusion */}
      <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div
        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[680px] h-[150px] sm:h-[210px] rounded-full blur-3xl transition-opacity duration-300 ${
          vesperActive ? "opacity-90" : "opacity-60"
        }`}
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(124,58,237,0.34) 0%, rgba(79,70,229,0.16) 42%, transparent 74%)",
        }}
      />

      {/* Mirrored live hero text + ghost CTA silhouettes fading into the dark floor */}
      <div
        className={`confluo-hero-mirror-mask absolute inset-0 flex items-center justify-center transition-opacity duration-200 ${
          vesperActive ? "opacity-[0.52]" : "opacity-[0.38]"
        }`}
      >
        <div className="confluo-hero-mirror-plane flex flex-col items-center text-center blur-[2.5px] sm:blur-[3.5px] px-4">
          {/* Reflected CTA & subtext ghost outline */}
          <div className="mb-3 flex items-center gap-3 opacity-35">
            <span className="h-6 w-28 sm:w-36 rounded-full bg-white/60" />
            <span className="h-6 w-24 sm:w-32 rounded-full border border-white/25 bg-white/10" />
          </div>

          {/* Reflected live headline matching the upper hero state 1:1 */}
          <div className="font-display text-3xl sm:text-5xl md:text-[4rem] font-bold tracking-[-0.035em] leading-[1.06] text-white/85 max-w-4xl">
            <div className="whitespace-pre-wrap break-words">
              {renderMirroredLine(line1, vesperLine === 1, vesperCaretIndex, vesperActive)}
            </div>
            <div className="whitespace-pre-wrap break-words text-indigo-200/80">
              {renderMirroredLine(line2, vesperLine === 2, vesperCaretIndex, vesperActive)}
            </div>
          </div>
        </div>
      </div>

      {/* Centered 3D Dark-Glass Beveled Confluo Prism Sculpture */}
      <div className="relative z-10 flex h-full items-center justify-center">
        <div
          className={`relative transition-transform duration-500 ${
            vesperActive ? "scale-[1.03]" : "scale-100"
          }`}
        >
          {/* Violet caustic floor glow underneath the right bevel */}
          <div
            className={`absolute -bottom-3 left-1/2 -translate-x-1/2 h-8 w-24 sm:w-32 rounded-full blur-xl transition-all duration-300 ${
              vesperActive
                ? "bg-violet-500/55 opacity-100"
                : "bg-indigo-500/35 opacity-75"
            }`}
          />

          <svg
            viewBox="0 0 180 156"
            className="h-[108px] w-[124px] sm:h-[146px] sm:w-[168px] drop-shadow-[0_20px_36px_rgba(0,0,0,0.92)]"
            fill="none"
          >
            <defs>
              <linearGradient id="confluo-prism-top" x1="28" y1="12" x2="148" y2="110" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#2b2b34" stopOpacity="0.88" />
                <stop offset="45%" stopColor="#121218" stopOpacity="0.84" />
                <stop offset="100%" stopColor="#07070b" stopOpacity="0.92" />
              </linearGradient>
              <linearGradient id="confluo-prism-bottom" x1="36" y1="54" x2="132" y2="146" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#23232c" stopOpacity="0.86" />
                <stop offset="55%" stopColor="#0d0d13" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#1a162b" stopOpacity="0.92" />
              </linearGradient>
              <linearGradient id="confluo-prism-rim" x1="30" y1="16" x2="145" y2="136" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="rgba(255,255,255,0.52)" />
                <stop offset="45%" stopColor="rgba(255,255,255,0.16)" />
                <stop offset="100%" stopColor="rgba(167,139,250,0.48)" />
              </linearGradient>
              <linearGradient id="confluo-prism-violet-edge" x1="88" y1="80" x2="112" y2="142" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="rgba(167,139,250,0.95)" />
                <stop offset="100%" stopColor="rgba(99,102,241,0.15)" />
              </linearGradient>
            </defs>

            {/* Upper-right obsidian prism wing */}
            <path
              d="M44 26 L138 56 L102 86 L62 72 L44 26 Z"
              fill="url(#confluo-prism-top)"
              stroke="url(#confluo-prism-rim)"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Upper glass bevel highlight facet */}
            <path
              d="M46 28 L134 56 L112 66 L54 46 Z"
              fill="rgba(255,255,255,0.06)"
            />

            {/* Lower-left interlocked obsidian prism wing */}
            <path
              d="M36 62 L126 92 L92 134 L62 122 L84 96 L36 80 Z"
              fill="url(#confluo-prism-bottom)"
              stroke="url(#confluo-prism-rim)"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />

            {/* Frosted vertical glass thickness + violet light refraction bar */}
            <path
              d="M126 92 L92 134 L98 140 L132 98 Z"
              fill="#0a0a0f"
              fillOpacity="0.92"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
            <line
              x1="97"
              y1="96"
              x2="97"
              y2="130"
              stroke="url(#confluo-prism-violet-edge)"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Crisp outer specular edge accent */}
            <line
              x1="44"
              y1="26"
              x2="138"
              y2="56"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Subtle bottom fade merging cleanly into Hero / Workbench below */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#08080a] to-transparent" />
    </div>
  );
}
