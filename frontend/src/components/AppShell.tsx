import { Component, Suspense, useEffect, useMemo, useState, type ErrorInfo, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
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
  wide = false,
}: {
  children: ReactNode;
  wide?: boolean;
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const userAuthEndpoint = useMemo(() => makeUserAuthEndpoint(), []);
  const width = wide ? "max-w-7xl" : "max-w-5xl";

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredCommands = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    if (!q) return QUICK_COMMANDS;
    return QUICK_COMMANDS.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) || cmd.hint.toLowerCase().includes(q)
    );
  }, [paletteQuery]);

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f5] selection:bg-white selection:text-black">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#27272a] bg-[#121214]/90 backdrop-blur-md">
        <div className={`mx-auto flex ${width} items-center justify-between px-4 sm:px-6 py-2.5`}>
          <div className="flex items-center gap-6">
            <Link to="/dashboard" className="flex items-center gap-2 group">
              <span className="flex h-7 w-7 items-center justify-center rounded border border-[#27272a] bg-[#09090b] text-white font-mono text-xs font-bold transition-colors group-hover:border-white">
                <Terminal size={14} />
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-[#f4f4f5]">
                Confluo
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-white ml-1 align-baseline animate-pulse" />
              </span>
            </Link>

            <nav className="hidden sm:flex items-center gap-4 font-mono text-xs text-[#a1a1aa]">
              <Link to="/dashboard" className="text-white font-medium hover:text-white transition-colors">
                Workspaces
              </Link>
              <Link to="/landing" className="hover:text-[#f4f4f5] transition-colors">
                Public Overview
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setPaletteQuery("");
                setPaletteOpen(true);
              }}
              aria-label="Open command palette"
              className="inline-flex items-center gap-2 rounded-lg border border-[#27272a] bg-[#09090b] px-2 sm:px-2.5 py-1.5 sm:py-1 font-mono text-[11px] text-[#a1a1aa] hover:border-zinc-500 hover:text-white transition-colors"
            >
              <Search size={13} />
              <span className="hidden sm:inline">Quick Jump</span>
              <kbd className="hidden sm:inline-block rounded border border-[#27272a] bg-[#18181b] px-1.5 py-0.2 text-[10px] text-zinc-400">
                ⌘K
              </kbd>
            </button>

            <div className="hidden md:flex items-center gap-2 rounded-full border border-[#27272a] bg-[#09090b] px-2.5 py-0.5 font-mono text-[11px] text-[#a1a1aa]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Liveblocks • E2B Online</span>
            </div>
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
      {paletteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm pt-24 px-4"
          onClick={() => setPaletteOpen(false)}
        >
          <div
            role="dialog"
            aria-label="Command palette"
            className="w-full max-w-lg rounded-2xl border border-[#27272a] bg-[#121214] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-[#27272a] px-4 py-3">
              <Search size={15} className="text-zinc-500" />
              <input
                type="text"
                autoFocus
                placeholder="Type a command or destination…"
                value={paletteQuery}
                onChange={(e) => setPaletteQuery(e.target.value)}
                className="w-full bg-transparent font-mono text-xs text-white placeholder-zinc-500 focus:outline-none"
              />
              <button
                type="button"
                aria-label="Close command palette"
                onClick={() => setPaletteOpen(false)}
                className="rounded p-1 text-zinc-500 hover:text-white"
              >
                <X size={14} />
              </button>
            </div>

            <div className="p-2 max-h-72 overflow-y-auto space-y-1">
              {filteredCommands.length === 0 ? (
                <div className="px-3 py-6 text-center font-mono text-xs text-zinc-500">
                  No matching commands
                </div>
              ) : (
                filteredCommands.map((cmd) => {
                  const Icon = cmd.icon;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      onClick={() => {
                        setPaletteOpen(false);
                        navigate(cmd.to);
                      }}
                      className="w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-left hover:bg-[#18181b] transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#27272a] bg-[#09090b] text-zinc-300 group-hover:border-zinc-500 group-hover:text-white">
                          <Icon size={14} />
                        </span>
                        <div>
                          <div className="font-sans text-xs font-medium text-zinc-200 group-hover:text-white">
                            {cmd.label}
                          </div>
                          <div className="font-mono text-[10px] text-zinc-500">
                            {cmd.hint}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-[10px] text-zinc-600 group-hover:text-zinc-400">
                        Jump →
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
