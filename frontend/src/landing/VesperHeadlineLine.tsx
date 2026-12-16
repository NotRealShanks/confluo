import { useRef, type KeyboardEvent } from "react";
import type { TextHighlightRange, VesperPhase } from "./useVesperRevert";

interface VesperHeadlineLineProps {
  text: string;
  phase: VesperPhase;
  caretIndex: number;
  highlightRange: TextHighlightRange | null;
  showVesperCaret: boolean;
  isEditing: boolean;
  gradient?: boolean;
  ariaLabel: string;
  botName?: string;
  onStartEdit: () => void;
  onEndEdit: () => void;
  onChange: (nextValue: string) => void;
}

/**
 * Editable hero headline line with an inline Liveblocks-style Vesper caret
 * that highlights and deletes unauthorized visitor edits character-by-character.
 */
export function VesperHeadlineLine({
  text,
  phase,
  caretIndex,
  highlightRange,
  showVesperCaret,
  isEditing,
  gradient = false,
  ariaLabel,
  botName = "Vesper",
  onStartEdit,
  onEndEdit,
  onChange,
}: VesperHeadlineLineProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isReverting = phase === "deleting" || phase === "typing";

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === "Escape") {
      event.preventDefault();
      inputRef.current?.blur();
      onEndEdit();
    }
  };

  if (isEditing && !isReverting) {
    return (
      <span className="relative inline-flex w-full max-w-full justify-center">
        <input
          ref={inputRef}
          type="text"
          value={text}
          aria-label={ariaLabel}
          autoFocus
          enterKeyHint="done"
          maxLength={64}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onEndEdit}
          onKeyDown={handleKeyDown}
          className="w-full max-w-[92vw] sm:max-w-4xl min-h-[44px] rounded-xl bg-white/[0.03] px-2 text-center font-display font-bold tracking-[-0.035em] leading-[1.08] text-white caret-violet-400 outline-none border border-violet-400/35 selection:bg-violet-500/35"
        />
      </span>
    );
  }

  const textStyleClass = gradient
    ? "text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-200 to-indigo-300"
    : "text-white";

  const safeCaret = Math.max(0, Math.min(text.length, caretIndex));

  const renderAnimatedText = () => {
    if (!showVesperCaret) {
      return text || "\u00A0";
    }

    const caretClass = `confluo-vesper-caret ${
      isReverting ? "confluo-vesper-caret-active" : ""
    }`;

    if (highlightRange && highlightRange.end > highlightRange.start) {
      const hStart = Math.max(0, Math.min(text.length, highlightRange.start));
      const hEnd = Math.max(hStart, Math.min(text.length, highlightRange.end));
      const before = text.slice(0, hStart);
      const highlighted = text.slice(hStart, hEnd);
      const after = text.slice(hEnd);

      return (
        <>
          {before}
          <span
            className="rounded bg-violet-500/25 px-0.5 text-violet-100 ring-1 ring-violet-400/40"
            style={{ WebkitTextFillColor: "#ede9fe" }}
          >
            {highlighted}
          </span>
          <span className={caretClass} data-bot={botName} aria-hidden="true" />
          {after}
        </>
      );
    }

    const before = text.slice(0, safeCaret);
    const after = text.slice(safeCaret);

    return (
      <>
        {before}
        <span className={caretClass} data-bot={botName} aria-hidden="true" />
        {after}
      </>
    );
  };

  return (
    <span
      role="textbox"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-readonly={false}
      onClick={onStartEdit}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onStartEdit();
        }
      }}
      title="Click to edit — Vesper keeps sync"
      className={`group relative inline-block max-w-full cursor-text rounded-lg px-1.5 -mx-1.5 transition-colors hover:bg-white/[0.03] focus-visible:outline-2 focus-visible:outline-violet-400/70 focus-visible:outline-offset-4 ${textStyleClass}`}
    >
      {renderAnimatedText()}
    </span>
  );
}
