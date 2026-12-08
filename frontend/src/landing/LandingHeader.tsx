import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../auth/context";
import { ArrowRight, Terminal, Menu, X } from "lucide-react";

export function LandingHeader() {
  const { status, user } = useAuth();
  const isAuthenticated = status === "authenticated";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => setMobileMenuOpen((prev) => !prev);
  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.06] bg-[#08080a]/85 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link to="/" onClick={closeMobileMenu} className="flex items-center gap-2.5 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white font-mono text-xs font-bold transition-all group-hover:border-indigo-400/50 group-hover:bg-indigo-500/10">
              <Terminal size={15} className="text-zinc-200 group-hover:text-indigo-400 transition-colors" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-white flex items-center">
              Confluo
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-indigo-400 ml-1.5 animate-pulse" />
            </span>
          </Link>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-zinc-400">
          <a href="#features" className="transition-colors hover:text-white">
            Features
          </a>
          <a href="#how-it-works" className="transition-colors hover:text-white">
            How it works
          </a>
          <a href="#sandbox" className="transition-colors hover:text-white">
            Cloud Sandbox
          </a>
        </nav>

        {/* Actions (Desktop) */}
        <div className="hidden sm:flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-full border border-white bg-white text-zinc-950 px-4 py-2 font-sans text-xs font-semibold transition-all hover:bg-zinc-200 hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              <span>{user?.name ? `Dashboard (${user.name})` : "Open Dashboard"}</span>
              <ArrowRight size={13} />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2 font-sans text-xs font-medium text-zinc-300 transition-colors hover:text-white hover:bg-white/5"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center gap-1.5 rounded-full border border-white bg-white text-zinc-950 px-4 py-2 font-sans text-xs font-semibold transition-all hover:bg-zinc-200 hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]"
              >
                <span>Start coding</span>
                <ArrowRight size={13} />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden">
          <button
            type="button"
            onClick={toggleMobileMenu}
            aria-label="Toggle navigation menu"
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-zinc-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-white/10 bg-[#0d0e12] px-5 py-6 space-y-4">
          <nav className="flex flex-col space-y-3 text-sm font-medium text-zinc-300">
            <a href="#features" onClick={closeMobileMenu} className="hover:text-white">
              Features
            </a>
            <a href="#how-it-works" onClick={closeMobileMenu} className="hover:text-white">
              How it works
            </a>
            <a href="#sandbox" onClick={closeMobileMenu} className="hover:text-white">
              Cloud Sandbox
            </a>
          </nav>
          <div className="pt-4 border-t border-white/10 flex flex-col gap-2.5">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                onClick={closeMobileMenu}
                className="w-full text-center rounded-lg bg-white text-black py-2.5 text-xs font-semibold"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className="w-full text-center rounded-lg border border-white/10 bg-white/5 py-2.5 text-xs font-medium text-white"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={closeMobileMenu}
                  className="w-full text-center rounded-lg bg-white text-black py-2.5 text-xs font-semibold"
                >
                  Start coding together
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
