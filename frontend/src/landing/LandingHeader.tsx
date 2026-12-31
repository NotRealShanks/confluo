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
    <header className="sticky top-0 z-50 w-full border-b border-[#e4dff5] bg-white/90 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link to="/" onClick={closeMobileMenu} className="flex items-center gap-2.5 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#d5cfef] bg-[#f4f3fb] text-[#7c3aed] font-mono text-xs font-bold transition-all group-hover:border-[#7c3aed]/50 group-hover:bg-[#ece9fd]">
              <Terminal size={15} className="text-[#7c3aed] transition-transform group-hover:scale-105" />
            </span>
            <span className="font-display text-xl font-medium tracking-[-0.02em] text-[#191034] flex items-center">
              Confluo
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#7c3aed] ml-1.5" />
            </span>
          </Link>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-[14px] font-medium text-[#514969]">
          <a href="#features" className="transition-colors hover:text-[#7c3aed]">
            Features
          </a>
          <a href="#how-it-works" className="transition-colors hover:text-[#7c3aed]">
            How it works
          </a>
          <a href="#sandbox" className="transition-colors hover:text-[#7c3aed]">
            Cloud Sandbox
          </a>
        </nav>

        {/* Actions (Desktop) */}
        <div className="hidden sm:flex items-center gap-2.5">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg bg-[#7c3aed] text-white px-4 py-2 font-sans text-sm font-medium transition-all hover:bg-[#6d28d9] shadow-[0_1px_2px_rgba(25,16,52,0.12),0_4px_12px_rgba(124,58,237,0.2)]"
            >
              <span>{user?.name ? `Dashboard (${user.name})` : "Open Dashboard"}</span>
              <ArrowRight size={14} />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2 font-sans text-sm font-medium text-[#191034] transition-colors hover:bg-[#f4f3fb] hover:text-[#7c3aed]"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#7c3aed] text-white px-4 py-2 font-sans text-sm font-medium transition-all hover:bg-[#6d28d9] shadow-[0_1px_2px_rgba(25,16,52,0.12),0_4px_12px_rgba(124,58,237,0.22)]"
              >
                <span>Start coding</span>
                <ArrowRight size={14} />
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
            className="rounded-lg border border-[#d5cfef] bg-[#f4f3fb] p-2 text-[#514969] hover:text-[#191034] hover:border-[#7c3aed]/50 focus:outline-none focus:ring-2 focus:ring-[#7c3aed]"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#e4dff5] bg-white px-5 py-6 space-y-4 shadow-lg">
          <nav className="flex flex-col space-y-3 text-sm font-medium text-[#514969]">
            <a href="#features" onClick={closeMobileMenu} className="hover:text-[#7c3aed]">
              Features
            </a>
            <a href="#how-it-works" onClick={closeMobileMenu} className="hover:text-[#7c3aed]">
              How it works
            </a>
            <a href="#sandbox" onClick={closeMobileMenu} className="hover:text-[#7c3aed]">
              Cloud Sandbox
            </a>
          </nav>
          <div className="pt-4 border-t border-[#e4dff5] flex flex-col gap-2.5">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                onClick={closeMobileMenu}
                className="w-full text-center rounded-lg bg-[#7c3aed] text-white py-2.5 text-sm font-medium hover:bg-[#6d28d9]"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className="w-full text-center rounded-lg border border-[#d5cfef] bg-[#f4f3fb] py-2.5 text-sm font-medium text-[#191034]"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={closeMobileMenu}
                  className="w-full text-center rounded-lg bg-[#7c3aed] text-white py-2.5 text-sm font-medium hover:bg-[#6d28d9]"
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
