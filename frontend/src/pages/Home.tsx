import { useDialogFocus } from "../components/useDialogFocus";
import { useState, useRef, useEffect } from "react";
import { Link } from "react-router";
import AppShell from "../components/AppShell";
import { WorkspaceCard } from "../projects/WorkspaceCard";
import { ActivityFeed, Heatmap, Resume } from "../projects/Overview";
import { historyFor, saveHistory, type Preferences } from "../projects/personal";
import "./dashboard.css";
import { useProjects } from "../projects/hooks";
import { useAuth } from "../auth/context";
import { getTemplateById, TemplateIcon } from "../templates";
import { deleteProject } from "../api/projects";
import { ApiError } from "../api/client";
import type { Project } from "../api/types";
import {
  Search,
  FolderCode,
  Clock,
  Star, Users, Layers, UserRound,
  Plus,
  RefreshCw,
  AlertTriangle,
  Trash2,
  X,
  LayoutGrid,
  List,
  Sparkles,
} from "lucide-react";

type ProjectFilter = "all" | "recent" | "mine" | "shared" | "starred";
type ViewMode = "grid" | "list";

const QUICK_TEMPLATES = [
  { id: "react-ts", label: "React + TS" },
  { id: "python", label: "Python 3" },
  { id: "cpp", label: "C++20" },
  { id: "rust", label: "Rust" },
  { id: "html-css-js", label: "HTML / CSS / JS" },
];


export default function Home() {
  const { user } = useAuth();
  const { state, reload, removeProject } = useProjects();
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const uid = user?.id ?? "";
  const [personal, setPersonal] = useState(() => historyFor(uid));
  const viewMode = personal.view === "list" ? "list" : "grid";
  const projects = state.status === "ready" ? state.data : [];
  const resumed = projects.filter(p => personal.projects[p.id]?.opened)
    .sort((a,b) => personal.projects[b.id].opened! - personal.projects[a.id].opened!).slice(0, 3);
  function change(id: string, patch: Preferences) {
    const data = { ...personal, projects: { ...personal.projects,
      [id]: { ...personal.projects[id], ...patch } } };
    setPersonal(data);
    saveHistory(uid, { ...data, days: historyFor(uid).days });
  }
  function setViewMode(view: ViewMode) {
    setPersonal({ ...personal, view });
    saveHistory(uid, { ...historyFor(uid), view });
  }
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" && !document.querySelector('[aria-modal="true"]') &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Delete project state
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const deletion = useDialogFocus(!!deleteTarget);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);


  const ownerCount = projects.filter(p => p.role === "OWNER").length;
  const sharedCount = projects.length - ownerCount;
  const query = searchQuery.trim().toLowerCase();
  const filteredProjects = projects.filter(p => {
    if (!p.title.toLowerCase().includes(query)) return false;
    if (filter === "starred") return personal.projects[p.id]?.starred;
    if (filter === "mine") return p.role === "OWNER";
    if (filter === "shared") return p.role !== "OWNER";
    return true;
  }).sort((a,b) => filter === "recent"
    ? Date.parse(b.updatedAt) - Date.parse(a.updatedAt)
    : Number(!!personal.projects[b.id]?.pinned) - Number(!!personal.projects[a.id]?.pinned));

  const confirmDeleteProject = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteProject(deleteTarget.id);
      removeProject(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err) {

      setDeleteError(err instanceof ApiError && err.status === 403
        ? "Only the owner can delete this workspace."
        : "We couldn’t delete this workspace. Refresh the page and try again.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell wide projects={projects}>
      <div className="dash-welcome">
        <div className="min-w-0">
          <h1 className="font-display break-words text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[#191034] mt-1">
            Welcome back, {user?.name?.split(" ")[0] || "Engineer"}
          </h1>
          <p className="text-sm text-[#686082] mt-1 font-sans">
            {state.status === "ready"
              ? `${state.data.length} total projects (${ownerCount} owned, ${sharedCount} shared)`
              : state.status === "error" ? "Workspaces unavailable" : "Loading workspaces…"}
          </p>
        </div>

        <Heatmap days={personal.days} />
        <Link
          to="/projects/new"
          role="button"
          aria-label="Create Workspace"
          className="confluo-press inline-flex items-center gap-2 rounded-lg bg-[#7c3aed] text-white px-5 py-2.5 font-sans text-sm font-semibold hover:bg-[#6d28d9] shadow-[0_2px_4px_rgba(25,16,52,0.12),0_8px_20px_rgba(124,58,237,0.25)] shrink-0 self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>Create Workspace</span>
        </Link>
      </div>


      <div className="dash-layout">
        <aside>
          <nav aria-label="Workspaces">
            {([
              ["all", "All Workspaces", Layers],
              ["recent", "Recently Active", Clock],
              ["starred", "Starred", Star],
              ["mine", "My Projects (" + ownerCount + ")", UserRound],
              ["shared", "Shared with me (" + sharedCount + ")", Users],
            ] as const).map(([id, label, Icon]) =>
              <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>
                <Icon size={16} />{label}
              </button>)}
          </nav>
          <ActivityFeed projects={filteredProjects} />
        </aside>
        <section className="min-w-0">
        {filter === "all" && !searchQuery && <Resume projects={resumed} />}
        <div className="quick-start">
          <span className="flex items-center gap-2 text-sm font-semibold"><Sparkles size={15} />Quick start</span>
          {QUICK_TEMPLATES.map((tpl) => {
            const templateMeta = getTemplateById(tpl.id);
            return (
              <Link
                key={tpl.id}
                to={`/projects/new?template=${tpl.id}`}
                className="confluo-press inline-flex items-center gap-1.5 rounded-lg border border-[#d5cfef] bg-white px-2.5 py-1 font-mono text-[11px] text-[#191034] hover:border-[#7c3aed]/50 hover:bg-[#f4f3fb]"
              >
                <TemplateIcon icon={templateMeta.icon} className="h-3.5 w-3.5" />
                <span>{tpl.label}</span>
              </Link>
            );

          })}
          <Link to="/projects/new" className="text-accent-indigo text-sm font-semibold">All templates →</Link>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 mt-6">
          <h2 className="font-display text-2xl">{searchQuery ? "Results" : "Projects"} <span className="text-sm text-text-secondary">{filteredProjects.length}</span></h2>
        {/* Search Input & View Toggle */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#847ba0]" />
            <input
              aria-label="Search projects" ref={searchInputRef}
              type="text"
              placeholder="Search projects by title…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-[#d5cfef] bg-white pl-9 pr-14 py-1.5 font-sans text-sm text-[#191034] placeholder-[#a39ac1] focus:border-[#7c3aed] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/15 transition-all"
            />
            {searchQuery ? (
              <button
                type="button"
                aria-label="CLEAR"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono font-semibold text-[#7c3aed] hover:text-[#191034] flex items-center gap-0.5"
              >
                <X size={11} />
                <span>CLEAR</span>
              </button>
            ) : (
              <kbd className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-[#d5cfef] bg-[#f4f3fb] px-1.5 py-0.2 font-mono text-[10px] text-[#686082]">
                /
              </kbd>
            )}
          </div>

          <div className="inline-flex items-center rounded-lg border border-[#d5cfef] bg-white p-0.5" role="group" aria-label="View mode">
            <button
              type="button"
              aria-label="Grid view" aria-pressed={viewMode === "grid"}
              onClick={() => setViewMode("grid")}
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === "grid" ? "bg-[#191034] text-white" : "text-[#686082] hover:text-[#191034]"
              }`}
            >
              <LayoutGrid size={13} />
            </button>
            <button
              type="button"
              aria-label="List view" aria-pressed={viewMode === "list"}
              onClick={() => setViewMode("list")}
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === "list" ? "bg-[#191034] text-white" : "text-[#686082] hover:text-[#191034]"
              }`}
            >
              <List size={13} />
            </button>
          </div>
        </div>
      </div>


      {state.status === "loading" && (
        <div role="status" aria-label="Loading projects" className="workspaces">
          {[1,2,3].map(i => <div key={i} className="workspace h-60 motion-safe:animate-pulse">
            <div className="w-2/3 h-5 rounded bg-surface-elevated" />
            <div className="h-28 rounded-xl bg-surface-lavender" />
          </div>)}
        </div>
      )}
      {/* Error State */}
      {state.status === "error" && (
        <div
          role="alert"
          className="mt-8 rounded-2xl border border-[#fecaca] bg-[#fef2f2] p-5 font-sans text-sm text-[#dc2626] flex items-start justify-between gap-4"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={16} className="shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#991b1b]">Failed to load project workspaces.</p>
              <p className="text-xs text-[#b91c1c] mt-1">
                Check your connection and try again. If this continues, sign in again.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={reload}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#fca5a5] bg-white px-3 py-1.5 font-sans text-xs font-medium text-[#991b1b] hover:bg-[#fee2e2] transition-colors shrink-0"
          >
            <RefreshCw size={12} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Empty State: Zero Projects Total */}
      {state.status === "ready" && state.data.length === 0 && (
        <div className="mt-12 rounded-2xl border border-[#d5cfef] bg-white p-12 text-center shadow-[0_2px_10px_rgba(25,16,52,0.03)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d5cfef] bg-[#f4f3fb] text-[#7c3aed] mb-4">
            <FolderCode size={22} />
          </div>
          <h3 className="font-display text-2xl font-medium text-[#191034]">Start your first project</h3>
          <p className="mt-2 text-sm text-[#686082] max-w-sm mx-auto leading-relaxed font-sans">
            Pick a template above or start with an empty workspace. Use Share in the editor to invite your first teammate.
          </p>
          <div className="mt-6">
            <Link
              to="/projects/new"
              role="button"
              className="inline-flex items-center gap-2 rounded-lg bg-[#7c3aed] text-white px-5 py-2.5 font-sans text-sm font-semibold hover:bg-[#6d28d9] transition-all"
            >
              <Plus size={15} />
              <span>Create Workspace</span>
            </Link>
          </div>
        </div>
      )}

      {/* Empty State: Search / Filter No Matches */}
      {state.status === "ready" && state.data.length > 0 && filteredProjects.length === 0 && (
        <div className="mt-10 rounded-2xl border border-[#d5cfef] bg-white p-8 text-center font-sans text-sm">
          <p className="text-[#686082]">{filter === "starred" && !searchQuery ? "Star a project to find it here." : "No projects match these filters."}</p>
          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setSearchQuery("");
            }}
            className="mt-3 text-[#7c3aed] font-semibold hover:underline"
          >
            Reset search and filters
          </button>
        </div>
      )}


        <div className={"workspaces " + viewMode}>
          {filteredProjects.map(project => (
            <WorkspaceCard key={project.id} project={project} prefs={personal.projects[project.id] || {}}
              update={patch => change(project.id, patch)}
              remove={() => { setDeleteError(null); setDeleteTarget(project); }} />
          ))}
        </div>
        </section>
      </div>
      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div ref={deletion} role="dialog" aria-modal="true" aria-label="Delete project"
          onKeyDown={event => { if (event.key === "Escape" && !deleting) setDeleteTarget(null); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191034]/45 backdrop-blur-sm p-4 animate-in fade-in duration-150"
          onClick={() => {
            if (!deleting) setDeleteTarget(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#d5cfef] bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-[#dc2626]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fef2f2] border border-[#fecaca]">
                <Trash2 size={20} />
              </div>
              <div>
                <h3 className="font-display text-lg font-medium text-[#191034]">
                  Delete Project Workspace
                </h3>
                <p className="font-sans text-xs text-[#686082]">
                  This action is permanent and cannot be undone
                </p>
              </div>
            </div>

            <p className="font-sans text-sm text-[#514969] leading-relaxed">
              Are you sure you want to permanently delete{" "}
              <strong className="text-[#191034]">"{deleteTarget.title}"</strong>? All
              collaborative files, CRDT document history, and guest share links will be removed.
            </p>

            {deleteError && (
              <div className="p-3 rounded-lg bg-[#fef2f2] border border-[#fecaca] text-[#dc2626] font-sans text-xs">
                {deleteError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(null);
                  setDeleteError(null);
                }}
                disabled={deleting}
                className="rounded-lg border border-[#d5cfef] bg-white px-4 py-2 font-sans text-sm font-medium text-[#191034] hover:bg-[#f4f3fb] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteProject}
                disabled={deleting}
                className="rounded-lg bg-[#dc2626] px-4 py-2 font-sans text-sm font-semibold text-white hover:bg-[#b91c1c] disabled:opacity-50 transition-colors"
              >
                {deleting ? "Deleting…" : "Delete Project"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
