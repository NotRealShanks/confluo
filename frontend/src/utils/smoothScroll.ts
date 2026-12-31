import type { MouseEvent as ReactMouseEvent } from "react";

let activeScrollRaf: number | null = null;
let cancelListenersCleanup: (() => void) | null = null;
let arriveTimeout: number | null = null;

const HEADER_OFFSET_PX = 64;
const MIN_DURATION_MS = 380;
const MAX_DURATION_MS = 780;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function cancelActiveScroll() {
  if (activeScrollRaf !== null) {
    window.cancelAnimationFrame(activeScrollRaf);
    activeScrollRaf = null;
  }
  if (cancelListenersCleanup) {
    cancelListenersCleanup();
    cancelListenersCleanup = null;
  }
}

function pulseSectionArrival(target: HTMLElement) {
  if (arriveTimeout !== null) {
    window.clearTimeout(arriveTimeout);
    arriveTimeout = null;
  }
  target.classList.remove("confluo-section-arrive");
  // Force reflow so re-clicking the same section replays the gentle settle pulse
  void target.offsetWidth;
  target.classList.add("confluo-section-arrive");
  arriveTimeout = window.setTimeout(() => {
    target.classList.remove("confluo-section-arrive");
    arriveTimeout = null;
  }, 950);
}

/**
 * Smoothly scrolls to a landing page section by id with header offset,
 * eased rAF interpolation, user-interrupt cancellation, and a subtle
 * arrival highlight. Respects prefers-reduced-motion.
 */
export function smoothScrollToSection(id: string): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  const target = document.getElementById(id);
  if (!target) {
    return false;
  }

  cancelActiveScroll();

  const prefersReducedMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

  const startY = window.scrollY;
  const maxScrollY = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight,
  );
  const rawTargetY = target.getBoundingClientRect().top + startY - HEADER_OFFSET_PX;
  const targetY = Math.max(0, Math.min(rawTargetY, maxScrollY));
  const distance = targetY - startY;

  if (window.history?.replaceState) {
    window.history.replaceState(null, "", `#${id}`);
  }

  if (prefersReducedMotion || Math.abs(distance) < 4) {
    window.scrollTo({ top: targetY, behavior: "auto" });
    pulseSectionArrival(target);
    return true;
  }

  const duration = Math.min(
    MAX_DURATION_MS,
    Math.max(MIN_DURATION_MS, Math.abs(distance) * 0.48),
  );
  const startTime = performance.now();

  const onUserInterrupt = () => cancelActiveScroll();
  window.addEventListener("wheel", onUserInterrupt, { passive: true, once: true });
  window.addEventListener("touchstart", onUserInterrupt, { passive: true, once: true });
  window.addEventListener("keydown", onUserInterrupt, { passive: true, once: true });
  cancelListenersCleanup = () => {
    window.removeEventListener("wheel", onUserInterrupt);
    window.removeEventListener("touchstart", onUserInterrupt);
    window.removeEventListener("keydown", onUserInterrupt);
  };

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = easeInOutCubic(progress);

    window.scrollTo({ top: startY + distance * eased, behavior: "auto" });

    if (progress < 1) {
      activeScrollRaf = window.requestAnimationFrame(step);
    } else {
      cancelActiveScroll();
      pulseSectionArrival(target);
    }
  };

  activeScrollRaf = window.requestAnimationFrame(step);
  return true;
}

/**
 * Click handler factory for in-page `#section` links.
 */
export function handleSmoothAnchorClick(
  id: string,
  afterClick?: () => void,
): (event: ReactMouseEvent<HTMLAnchorElement>) => void {
  return (event) => {
    // Let modified clicks (new tab/window) behave natively
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    const target = document.getElementById(id);
    if (!target) {
      return;
    }
    event.preventDefault();
    afterClick?.();
    smoothScrollToSection(id);
  };
}
