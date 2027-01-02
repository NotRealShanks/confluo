import { ThemeToggle } from "../components/ThemeToggle";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { useAuth } from "../auth/context";
import { ArrowRight, Terminal, Menu, X } from "lucide-react";
import { handleSmoothAnchorClick } from "../utils/smoothScroll";

const NAV_ITEMS = [
  { id: "features", label: "Features" },
  { id: "how-it-works", label: "How it works" },
  { id: "sandbox", label: "Cloud Sandbox" },
] as const;

export function LandingHeader() {
  const { status, user } = useAuth();
  const isAuthenticated = status === "authenticated";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const lockedSectionRef = useRef<string | null>(null);
  const lockTimeoutRef = useRef<number | null>(null);

  const toggleMobileMenu = () => setMobileMenuOpen((prev) => !prev);
  const closeMobileMenu = () => setMobileMenuOpen(false);

  const clearScrollSpyLock = () => {
    lockedSectionRef.current = null;
    if (lockTimeoutRef.current !== null) {
      window.clearTimeout(lockTimeoutRef.current);
      lockTimeoutRef.current = null;
    }
  };

  const handleNavClick = (id: string, after?: () => void) =>
    handleSmoothAnchorClick(id, () => {
      clearScrollSpyLock();
      lockedSectionRef.current = id;
      setActiveSection(id);
      lockTimeoutRef.current = window.setTimeout(clearScrollSpyLock, 900);
      after?.();
    });

  useEffect(() => {
    const updateActive = () => {
      if (lockedSectionRef.current) return;
      const markerY = window.scrollY + 140;
      let current: string | null = null;
      let bestTop = -Infinity;

      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const top = el.offsetTop;
        const bottom = top + el.offsetHeight;
        if (markerY >= top && markerY < bottom && top >= bestTop) {
          bestTop = top;
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    const onManualScroll = () => clearScrollSpyLock();

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive, { passive: true });
    window.addEventListener("wheel", onManualScroll, { passive: true });
    window.addEventListener("touchstart", onManualScroll, { passive: true });
    return () => {
      clearScrollSpyLock();
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
      window.removeEventListener("wheel", onManualScroll);
      window.removeEventListener("touchstart", onManualScroll);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#e4dff5] bg-white/90 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link to="/" onClick={closeMobileMenu} className="confluo-press flex items-center gap-2.5 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#d5cfef] bg-[#f4f3fb] text-[#7c3aed] font-mono text-xs font-bold transition-all group-hover:border-[#7c3aed]/50 group-hover:bg-[#ece9fd]">
              <Terminal size={15} className="text-[#7c3aed] transition-transform duration-200 group-hover:scale-105" />
            </span>
            <span className="font-display text-xl font-medium tracking-[-0.02em] text-[#191034] flex items-center">
              Confluo
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#7c3aed] ml-1.5" />
            </span>
          </Link>
        </div>

        {/* Desktop Navigation Links with Sliding Active Underline */}
        <nav className="hidden md:flex items-center gap-4 lg:gap-8 text-[14px] font-medium text-[#514969]">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={event => handleNavClick(item.id)(event)}
                className={`relative py-1 transition-colors duration-200 hover:text-[#7c3aed] ${
                  isActive ? "text-[#7c3aed]" : ""
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="header-nav-underline"
                    transition={{ type: "spring", stiffness: 520, damping: 36 }}
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-[#7c3aed]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Actions (Desktop) */}
        <div className="flex items-center gap-2 ml-auto md:ml-0 mr-2 md:mr-0">
          <ThemeToggle />
        <div className="hidden md:flex items-center gap-2.5">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="confluo-press group inline-flex items-center gap-2 rounded-lg bg-[#7c3aed] text-white px-4 py-2 font-sans text-sm font-medium hover:bg-[#6d28d9] shadow-[0_1px_2px_rgba(25,16,52,0.12),0_4px_12px_rgba(124,58,237,0.2)]"
            >
              <span className="max-w-44 truncate">{user?.name ? `Dashboard (${user.name})` : "Open Dashboard"}</span>
              <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="confluo-press rounded-lg px-4 py-2 font-sans text-sm font-medium text-[#191034] hover:bg-[#f4f3fb] hover:text-[#7c3aed]"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="confluo-press group inline-flex items-center gap-1.5 rounded-lg bg-[#7c3aed] text-white px-4 py-2 font-sans text-sm font-medium hover:bg-[#6d28d9] shadow-[0_1px_2px_rgba(25,16,52,0.12),0_4px_12px_rgba(124,58,237,0.22)]"
              >
                <span>Start coding</span>
                <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </>
          )}
        </div>

        </div>
        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden">
          <button
            type="button"
            onClick={toggleMobileMenu}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="confluo-press rounded-lg border border-[#d5cfef] bg-[#f4f3fb] p-2 text-[#514969] hover:text-[#191034] hover:border-[#7c3aed]/50 focus:outline-none focus:ring-2 focus:ring-[#7c3aed]"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={mobileMenuOpen ? "close" : "open"}
                initial={{ opacity: 0, rotate: -60, scale: 0.8 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 60, scale: 0.8 }}
                transition={{ duration: 0.16 }}
                className="block"
              >
                {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Animated Mobile Drawer */}
      <AnimatePresence initial={false}>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden overflow-hidden border-b border-[#e4dff5] bg-white shadow-lg"
          >
            <div className="px-5 py-6 space-y-4">
              <nav className="flex flex-col space-y-3 text-sm font-medium text-[#514969]">
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={event => handleNavClick(item.id, closeMobileMenu)(event)}
                    className={`transition-colors hover:text-[#7c3aed] ${
                      activeSection === item.id ? "text-[#7c3aed] font-semibold" : ""
                    }`}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
              <div className="pt-4 border-t border-[#e4dff5] flex flex-col gap-2.5">
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    onClick={closeMobileMenu}
                    className="confluo-press w-full text-center rounded-lg bg-[#7c3aed] text-white py-2.5 text-sm font-medium hover:bg-[#6d28d9]"
                  >
                    Open Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={closeMobileMenu}
                      className="confluo-press w-full text-center rounded-lg border border-[#d5cfef] bg-[#f4f3fb] py-2.5 text-sm font-medium text-[#191034] hover:bg-[#ece9fd]"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/signup"
                      onClick={closeMobileMenu}
                      className="confluo-press w-full text-center rounded-lg bg-[#7c3aed] text-white py-2.5 text-sm font-medium hover:bg-[#6d28d9]"
                    >
                      Start coding together
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
