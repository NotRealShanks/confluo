import { useCallback, useEffect, useRef, useState } from "react";

export type VesperPhase = "idle" | "waiting" | "deleting" | "typing";

export interface TextHighlightRange {
  start: number;
  end: number;
}

export interface EditDiff {
  prefixLen: number;
  suffixLen: number;
  deleteCount: number;
  insertText: string;
}

/**
 * Computes the minimal changed middle slice between two strings using their
 * longest common prefix and non-overlapping longest common suffix.
 */
export function computeEditDiff(current: string, target: string): EditDiff {
  let prefixLen = 0;
  const minLen = Math.min(current.length, target.length);
  while (prefixLen < minLen && current[prefixLen] === target[prefixLen]) {
    prefixLen++;
  }

  let suffixLen = 0;
  while (
    suffixLen < current.length - prefixLen &&
    suffixLen < target.length - prefixLen &&
    current[current.length - 1 - suffixLen] === target[target.length - 1 - suffixLen]
  ) {
    suffixLen++;
  }

  return {
    prefixLen,
    suffixLen,
    deleteCount: current.length - prefixLen - suffixLen,
    insertText: target.slice(prefixLen, target.length - suffixLen),
  };
}

export interface UseVesperRevertOptions {
  originalText: string;
  idleDelayMs?: number;
  stepMs?: number;
  defaultCaretIndex?: number;
  onRevertStart?: () => void;
  onRevertComplete?: () => void;
}

export interface UseVesperRevertResult {
  text: string;
  phase: VesperPhase;
  caretIndex: number;
  highlightRange: TextHighlightRange | null;
  isDirty: boolean;
  isReverting: boolean;
  handleUserChange: (nextText: string) => void;
  nudgeRevert: (delayMs?: number) => void;
  cancelTimers: () => void;
}

/**
 * Tracks visitor edits on a landing-page text surface and spawns Vesper after
 * an idle pause to erase the user's changes and restore the canonical text.
 */
export function useVesperRevert({
  originalText,
  idleDelayMs = 750,
  stepMs = 38,
  defaultCaretIndex = originalText.length,
  onRevertStart,
  onRevertComplete,
}: UseVesperRevertOptions): UseVesperRevertResult {
  const [text, setText] = useState(originalText);
  const [phase, setPhase] = useState<VesperPhase>("idle");
  const [caretIndex, setCaretIndex] = useState(defaultCaretIndex);
  const [highlightRange, setHighlightRange] = useState<TextHighlightRange | null>(null);

  const textRef = useRef(originalText);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startCbRef = useRef(onRevertStart);
  const completeCbRef = useRef(onRevertComplete);

  useEffect(() => {
    startCbRef.current = onRevertStart;
    completeCbRef.current = onRevertComplete;
  }, [onRevertStart, onRevertComplete]);

  const clearAllTimers = useCallback(() => {
    if (idleTimerRef.current !== null) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (stepTimerRef.current !== null) {
      clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  const startRevertSequence = useCallback(() => {
    const current = textRef.current;
    if (current === originalText) {
      setPhase("idle");
      setHighlightRange(null);
      setCaretIndex(defaultCaretIndex);
      return;
    }

    startCbRef.current?.();

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (prefersReducedMotion) {
      textRef.current = originalText;
      setText(originalText);
      setPhase("idle");
      setHighlightRange(null);
      setCaretIndex(defaultCaretIndex);
      completeCbRef.current?.();
      return;
    }

    const { prefixLen, suffixLen, deleteCount, insertText } = computeEditDiff(
      current,
      originalText,
    );
    const prefix = current.slice(0, prefixLen);
    const suffix = suffixLen > 0 ? current.slice(current.length - suffixLen) : "";
    const wrongMiddle = current.slice(prefixLen, prefixLen + deleteCount);

    // Delete/type in larger chunks only for very large pastes so reverts stay snappy
    const deleteStride = deleteCount > 24 ? Math.ceil(deleteCount / 20) : 1;
    const typeStride = insertText.length > 28 ? Math.ceil(insertText.length / 22) : 1;

    let remainingDelete = deleteCount;
    let typedCount = 0;

    const finishRevert = () => {
      textRef.current = originalText;
      setText(originalText);
      setPhase("idle");
      setHighlightRange(null);
      setCaretIndex(defaultCaretIndex);
      completeCbRef.current?.();
    };

    const runTypeStep = () => {
      if (typedCount >= insertText.length) {
        finishRevert();
        return;
      }
      setPhase("typing");
      setHighlightRange(null);
      typedCount = Math.min(insertText.length, typedCount + typeStride);
      const next = `${prefix}${insertText.slice(0, typedCount)}${suffix}`;
      textRef.current = next;
      setText(next);
      setCaretIndex(prefixLen + typedCount);
      stepTimerRef.current = setTimeout(runTypeStep, stepMs);
    };

    const runDeleteStep = () => {
      if (remainingDelete <= 0) {
        setHighlightRange(null);
        if (insertText.length > 0) {
          stepTimerRef.current = setTimeout(runTypeStep, stepMs);
        } else {
          finishRevert();
        }
        return;
      }

      remainingDelete = Math.max(0, remainingDelete - deleteStride);
      const next = `${prefix}${wrongMiddle.slice(0, remainingDelete)}${suffix}`;
      textRef.current = next;
      setText(next);
      setCaretIndex(prefixLen + remainingDelete);
      setHighlightRange(
        remainingDelete > 0
          ? { start: prefixLen, end: prefixLen + remainingDelete }
          : null,
      );
      stepTimerRef.current = setTimeout(runDeleteStep, stepMs);
    };

    if (deleteCount > 0) {
      setPhase("deleting");
      setCaretIndex(prefixLen + deleteCount);
      setHighlightRange({ start: prefixLen, end: prefixLen + deleteCount });
      // Brief pause lets the visitor see Vesper highlight their text before backspacing it
      stepTimerRef.current = setTimeout(runDeleteStep, 160);
    } else {
      setPhase("typing");
      setCaretIndex(prefixLen);
      setHighlightRange(null);
      stepTimerRef.current = setTimeout(runTypeStep, 120);
    }
  }, [defaultCaretIndex, originalText, stepMs]);

  const scheduleRevert = useCallback(
    (delayMs: number) => {
      clearAllTimers();
      if (textRef.current === originalText) {
        setPhase("idle");
        setHighlightRange(null);
        setCaretIndex(defaultCaretIndex);
        return;
      }
      setPhase("waiting");
      idleTimerRef.current = setTimeout(() => {
        idleTimerRef.current = null;
        startRevertSequence();
      }, delayMs);
    },
    [clearAllTimers, defaultCaretIndex, originalText, startRevertSequence],
  );

  const handleUserChange = useCallback(
    (nextText: string) => {
      textRef.current = nextText;
      setText(nextText);
      setHighlightRange(null);
      scheduleRevert(idleDelayMs);
    },
    [idleDelayMs, scheduleRevert],
  );

  const nudgeRevert = useCallback(
    (delayMs = 280) => {
      if (textRef.current !== originalText && (phase === "waiting" || phase === "idle")) {
        scheduleRevert(delayMs);
      }
    },
    [originalText, phase, scheduleRevert],
  );

  return {
    text,
    phase,
    caretIndex,
    highlightRange,
    isDirty: text !== originalText,
    isReverting: phase === "deleting" || phase === "typing",
    handleUserChange,
    nudgeRevert,
    cancelTimers: clearAllTimers,
  };
}
