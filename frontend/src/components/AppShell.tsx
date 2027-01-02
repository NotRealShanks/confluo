import { useDialogFocus } from "./useDialogFocus";
import { ThemeToggle } from "./ThemeToggle";
import type { Project } from "../api/types";
import { Component, Suspense, useEffect, useMemo, useState, type ErrorInfo, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import AccountMenu from "./AccountMenu";
import { InboxNotificationMenu } from "../comments";
import { LiveblocksProvider } from "@liveblocks/react/suspense";
import { makeUserAuthEndpoint } from "../liveblocksAuth";
import { useAuth } from "../auth/context";
import {
  Terminal,
  Search,
  Plus,
  FolderCode,
  User,
  Settings,
  Globe,
  X,
} from "lucide-react";

class InboxErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.warn("[AppShell] Liveblocks inbox unavailable:", error, info);
    }
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

const QUICK_COMMANDS = [
  {
    id: "new-project",
    label: "Create New Workspace",
    hint: "Start from template or blank",
    to: "/projects/new",
    icon: Plus,
  },
  {
    id: "dashboard",
    label: "Go to Workspaces",
    hint: "View all owned & shared projects",
    to: "/dashboard",
    icon: FolderCode,
  },
  {
    id: "profile",
    label: "View Profile",
    hint: "Identity & account overview",
    to: "/profile",
    icon: User,
  },
  {
    id: "settings",
    label: "Account Settings",
    hint: "Manage profile & preferences",
    to: "/settings/profile",
    icon: Settings,
  },
  {
    id: "landing",
    label: "Public Overview",
    hint: "Open Confluo homepage",
    to: "/landing",
    icon: Globe,
  },
];

export default function AppShell({
  children,
  projects = [],
  wide = false,
}: {
  children: ReactNode;
  projects?: Project[];
  wide?: boolean;
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const userAuthEndpoint = useMemo(() => makeUserAuthEndpoint(), []);
  const width = wide ? "max-w-7xl" : "max-w-5xl";

  const [paletteOpen, setPaletteOpen] = useState(false);
  const palette = useDialogFocus(paletteOpen);
  const [paletteQuery, setPaletteQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        if (document.querySelector('[aria-modal="true"]') && !palette.current) return;
        e.preventDefault();
        setPaletteQuery("");
        setPaletteOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [palette]);

  const filteredCommands = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    const commands = projects.map(project => ({
      id: "project-" + project.id,
      label: project.title,
      hint: "Open workspace",
      to: "/projects/" + project.id,
      icon: FolderCode,
    }));
    return [...QUICK_COMMANDS, ...commands].filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) || cmd.hint.toLowerCase().includes(q)
    );
  }, [paletteQuery, projects]);

  return (
    <div className="min-h-screen bg-[#f9f8fd] text-[#191034] selection:bg-[#7c3aed] selection:text-white">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#e4dff5] bg-white/92 backdrop-blur-md">
        <div className={`mx-auto flex ${width} items-center justify-between px-4 sm:px-6 py-2.5`}>
          <div className="flex items-center gap-6">
            <Link to="/dashboard" className="confluo-press flex items-center gap-2.5 group">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#d5cfef] bg-[#f4f3fb] text-[#7c3aed] font-mono text-xs font-bold transition-colors group-hover:bg-[#ece9fd] group-hover:border-[#7c3aed]/50">
                <Terminal size={14} />
              </span>
              <span className="font-display text-xl font-medium tracking-[-0.02em] text-[#191034]">
                Confluo
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#7c3aed] ml-1.5 align-baseline" />
              </span>
            </Link>

            <nav className="hidden lg:flex items-center gap-4 font-sans text-sm text-[#686082]">
              <Link to="/dashboard" className="confluo-press text-[#191034] font-semibold hover:text-[#7c3aed]">
                Workspaces
              </Link>
              <Link to="/landing" className="confluo-press hover:text-[#7c3aed]">
                Public Overview
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-1 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                setPaletteQuery("");
                setPaletteOpen(true);
              }}
              aria-label="Open command palette"
              className="confluo-press inline-flex items-center gap-2 rounded-lg border border-[#d5cfef] bg-white px-2.5 sm:px-3 py-1.5 font-sans text-xs font-medium text-[#514969] hover:border-[#7c3aed]/50 hover:bg-[#f4f3fb] hover:text-[#191034]"
            >
              <Search size={13} className="text-[#7c3aed]" />
              <span className="hidden sm:inline">Quick Jump</span>
              <kbd className="hidden sm:inline-block rounded border border-[#d5cfef] bg-[#f4f3fb] px-1.5 py-0.2 font-mono text-[10px] text-[#686082]">
                {navigator.platform.includes("Mac") ? "⌘K" : "Ctrl K"}
              </kbd>
            </button>

            <ThemeToggle />
            {user && (
              <InboxErrorBoundary>
                <LiveblocksProvider authEndpoint={userAuthEndpoint}>
                  <Suspense fallback={null}>
                    <InboxNotificationMenu />
                  </Suspense>
                </LiveblocksProvider>
              </InboxErrorBoundary>
            )}
            <AccountMenu />
          </div>
        </div>
      </header>

      {/* Main Page Body */}
      <main className={`mx-auto ${width} px-4 sm:px-6 py-8`}>{children}</main>

      {/* Command Palette Modal */}
      <AnimatePresence>
        {paletteOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-start justify-center bg-[#191034]/45 backdrop-blur-sm pt-24 px-4"
            onClick={() => setPaletteOpen(false)}
          >
            <motion.div
              ref={palette} aria-modal="true"
              role="dialog"
              aria-label="Command palette"
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-lg rounded-2xl border border-[#d5cfef] bg-white shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="flex items-center gap-2.5 border-b border-[#ece9fd] px-4 py-3">
              <Search size={15} className="text-[#7c3aed]" />
              <input
                type="text"
                placeholder="Type a command or destination…"
                value={paletteQuery}
                aria-label="Search commands and projects"
                onKeyDown={event => {
                  if (event.key === "Enter" && filteredCommands[0]) {
                    setPaletteOpen(false);
                    navigate(filteredCommands[0].to);
                  }
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    event.currentTarget.closest('[role="dialog"]')?.querySelector<HTMLButtonElement>("[data-command]")?.focus();
                  }
                }}
                onChange={(e) => setPaletteQuery(e.target.value)}
                className="w-full bg-transparent font-sans text-sm text-[#191034] placeholder-[#a39ac1] focus:outline-none"
              />
              <button
                type="button"
                aria-label="Close command palette"
                onClick={() => setPaletteOpen(false)}
                className="rounded-lg p-1 text-[#686082] hover:bg-[#f4f3fb] hover:text-[#191034]"
              >
                <X size={14} />
              </button>
            </div>

            <div className="p-2 max-h-72 overflow-y-auto space-y-1">
              {filteredCommands.length === 0 ? (
                <div className="px-3 py-6 text-center font-sans text-sm text-[#847ba0]">
                  No matching commands
                </div>
              ) : (
                filteredCommands.map((cmd) => {
                  const Icon = cmd.icon;
                  return (
                    <button
                      key={cmd.id}
                      data-command
                      onKeyDown={event => {
                        if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
                        event.preventDefault();
                        const next = event.key === "ArrowDown" ? event.currentTarget.nextElementSibling : event.currentTarget.previousElementSibling;
                        if (next instanceof HTMLElement) next.focus();
                        else event.currentTarget.closest('[role="dialog"]')?.querySelector("input")?.focus();
                      }}
                      type="button"
                      onClick={() => {
                        setPaletteOpen(false);
                        navigate(cmd.to);
                      }}
                      className="w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-left hover:bg-[#f4f3fb] transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#d5cfef] bg-[#f4f3fb] text-[#7c3aed] group-hover:bg-[#7c3aed] group-hover:text-white transition-colors">
                          <Icon size={14} />
                        </span>
                        <div>
                          <div className="font-sans text-sm font-medium text-[#191034] break-all">
                            {cmd.label}
                          </div>
                          <div className="font-sans text-xs text-[#686082]">
                            {cmd.hint}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-[10px] text-[#847ba0] group-hover:text-[#7c3aed]">
                        Jump →
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
