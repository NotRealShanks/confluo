import { useState, useMemo, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import AppShell from "../components/AppShell";
import RoleBadge from "../components/RoleBadge";
import { ProjectMembersBadge } from "../components/ProjectMembersBadge";
import { formatDate } from "../lib/format";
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
  ArrowRight,
  Plus,
  RefreshCw,
  AlertTriangle,
  Trash2,
  X,
  LayoutGrid,
  List,
  Sparkles,
} from "lucide-react";

type ProjectFilter = "all" | "recent" | "mine" | "shared";
type ViewMode = "grid" | "list";

const QUICK_TEMPLATES = [
  { id: "react-ts", label: "React + TS" },
  { id: "python", label: "Python 3" },
  { id: "cpp", label: "C++20" },
  { id: "rust", label: "Rust" },
  { id: "html-css-js", label: "HTML / CSS / JS" },
];

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { state, reload, removeProject } = useProjects();
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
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
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Filter and search logic
  const filteredProjects = useMemo(() => {
    if (state.status !== "ready") return [];

    let list = [...state.data];

    // Filter by category
    if (filter === "mine") {
      list = list.filter((p) => p.role === "OWNER");
    } else if (filter === "shared") {
      list = list.filter((p) => p.role !== "OWNER");
    } else if (filter === "recent") {
      list.sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((p) => p.title.toLowerCase().includes(q));
    }

    return list;
  }, [state, filter, searchQuery]);

  const ownerCount = useMemo(() => {
    return state.status === "ready" ? state.data.filter((p) => p.role === "OWNER").length : 0;
  }, [state]);

  const sharedCount = useMemo(() => {
    return state.status === "ready" ? state.data.filter((p) => p.role !== "OWNER").length : 0;
  }, [state]);

  const confirmDeleteProject = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteProject(deleteTarget.id);
      removeProject(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err) {
      console.error("Failed to delete project:", err);
      if (err instanceof ApiError) {
        setDeleteError(`API Error (${err.status}): ${err.message}`);
      } else if (err instanceof Error) {
        setDeleteError(err.message);
      } else {
        setDeleteError("Failed to delete project. Please verify that the backend service is running.");
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell wide>
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#e4dff5]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d5cfef] bg-[#f4f3fb] px-3 py-0.5 font-mono text-[11px] text-[#514969] mb-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10b981] animate-pulse" />
            <span>Liveblocks CRDT • Realtime Connected</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[#191034] mt-1">
            Welcome back, {user?.name?.split(" ")[0] || "Engineer"}
          </h1>
          <p className="text-sm text-[#686082] mt-1 font-sans">
            {state.status === "ready"
              ? `${state.data.length} total projects (${ownerCount} owned, ${sharedCount} shared)`
              : "Loading workspaces..."}
          </p>
        </div>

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

      {/* Quick-Start Templates Strip (Warm Cream Fly.io Band) */}
      <div className="mt-6 rounded-2xl border border-[#e4e7d4] bg-[#f4f6eb] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-sans text-xs font-medium text-[#514969]">
          <Sparkles size={14} className="text-[#7c3aed]" />
          <span>Quick-start workspace:</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="mt-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 font-sans text-xs">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-lg px-3 py-1.5 font-medium transition-all ${
              filter === "all"
                ? "bg-[#191034] text-white shadow-sm"
                : "text-[#686082] hover:text-[#191034] hover:bg-[#ece9fd]"
            }`}
          >
            All Workspaces
          </button>
          <button
            type="button"
            onClick={() => setFilter("recent")}
            className={`rounded-lg px-3 py-1.5 font-medium transition-all ${
              filter === "recent"
                ? "bg-[#191034] text-white shadow-sm"
                : "text-[#686082] hover:text-[#191034] hover:bg-[#ece9fd]"
            }`}
          >
            Recently Active
          </button>
          <button
            type="button"
            onClick={() => setFilter("mine")}
            className={`rounded-lg px-3 py-1.5 font-medium transition-all ${
              filter === "mine"
                ? "bg-[#191034] text-white shadow-sm"
                : "text-[#686082] hover:text-[#191034] hover:bg-[#ece9fd]"
            }`}
          >
            My Projects ({ownerCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("shared")}
            className={`rounded-lg px-3 py-1.5 font-medium transition-all ${
              filter === "shared"
                ? "bg-[#191034] text-white shadow-sm"
                : "text-[#686082] hover:text-[#191034] hover:bg-[#ece9fd]"
            }`}
          >
            Shared with me ({sharedCount})
          </button>
        </div>

        {/* Search Input & View Toggle */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#847ba0]" />
            <input
              ref={searchInputRef}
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
              aria-label="Grid view"
              onClick={() => setViewMode("grid")}
              className={`rounded-md p-1.5 transition-colors ${
                viewMode === "grid" ? "bg-[#191034] text-white" : "text-[#686082] hover:text-[#191034]"
              }`}
            >
              <LayoutGrid size={13} />
            </button>
            <button
              type="button"
              aria-label="List view"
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

      {/* Loading State */}
      {state.status === "loading" && (
        <div className="mt-12 flex flex-col items-center justify-center p-12 rounded-2xl border border-[#d5cfef] bg-white font-mono text-xs text-[#686082]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#7c3aed] animate-ping" />
            <span>SYNCING WORKSPACE DIRECTORY…</span>
          </div>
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
                Unable to contact the backend service. Check network connectivity or authentication tokens.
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
          <h3 className="font-display text-2xl font-medium text-[#191034]">No project workspaces found</h3>
          <p className="mt-2 text-sm text-[#686082] max-w-sm mx-auto leading-relaxed font-sans">
            Create your first workspace to start writing code, configuring dependencies, and collaborating live.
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
          <p className="text-[#686082]">No projects match your current filter criteria.</p>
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

      {/* Project Cards Grid / List */}
      {state.status === "ready" && filteredProjects.length > 0 && (
        <div
          className={
            viewMode === "grid"
              ? "mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
              : "mt-6 flex flex-col gap-3"
          }
        >
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              role="article"
              onClick={() => navigate(`/projects/${project.id}`)}
              className="group relative flex flex-col justify-between rounded-2xl border border-[#d5cfef] bg-white p-5 hover:border-[#7c3aed]/55 cursor-pointer transition-all duration-200 shadow-[0_2px_10px_rgba(25,16,52,0.03)] hover:shadow-[0_18px_36px_-18px_rgba(25,16,52,0.16)]"
            >
              <div>
                {/* Card Header */}
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#ece9fd]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f4f3fb] border border-[#d5cfef] text-[#7c3aed] group-hover:bg-[#7c3aed] group-hover:text-white transition-colors shrink-0">
                      <FolderCode size={15} />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-mono text-[10px] text-[#847ba0] truncate">
                        room_{project.id.slice(-6)}
                      </span>
                      <span className="flex items-center gap-1.5 text-[10px] text-[#686082] font-mono whitespace-nowrap">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#10b981] shrink-0" />
                        <span>Liveblocks Sync</span>
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <RoleBadge role={project.role} />
                    {project.role === "OWNER" && (
                      <button
                        type="button"
                        title="Delete project workspace"
                        aria-label={`Delete ${project.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          setDeleteError(null);
                          setDeleteTarget(project);
                        }}
                        className="p-1.5 rounded-lg text-[#847ba0] hover:text-[#dc2626] hover:bg-[#fef2f2] border border-transparent hover:border-[#fecaca] transition-all z-20"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Card Title & Collaborators */}
                <div className="mt-3.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <h2 className="font-display text-xl font-medium text-[#191034] group-hover:text-[#7c3aed] transition-colors truncate min-w-0">
                      {project.title}
                    </h2>
                    {project.templateId && project.templateId !== "blank" && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-[#d5cfef] bg-[#f4f3fb] text-[10px] font-mono font-medium text-[#514969] whitespace-nowrap shrink-0">
                        <TemplateIcon icon={getTemplateById(project.templateId).icon} className="h-3 w-3 shrink-0" />
                        <span>{getTemplateById(project.templateId).name}</span>
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-sans text-xs text-[#686082]">
                      <Clock size={12} className="text-[#a39ac1]" />
                      <time dateTime={project.updatedAt}>Updated {formatDate(project.updatedAt)}</time>
                    </div>

                    <ProjectMembersBadge projectId={project.id} />
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="mt-4 pt-3.5 border-t border-[#ece9fd] flex items-center justify-between font-sans text-xs">
                <span className="text-[#847ba0]">
                  {project.role === "OWNER" ? "Owner Access" : "Collaborator Access"}
                </span>
                <span className="flex items-center gap-1.5 text-[#7c3aed] font-semibold group-hover:translate-x-1 transition-transform">
                  <span>Open Studio</span>
                  <ArrowRight size={13} />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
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
