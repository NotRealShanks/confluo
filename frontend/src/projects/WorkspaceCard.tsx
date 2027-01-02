import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { ArrowUpRight, Palette, Pin, Star, Trash2 } from "lucide-react";
import { apiFetch } from "../api/client";
import type { Project } from "../api/types";
import { ProjectMembersBadge } from "../components/ProjectMembersBadge";
import RoleBadge from "../components/RoleBadge";
import { formatDate } from "../lib/format";
import { getTemplateById, TemplateIcon } from "../templates";
import type { Preferences } from "./personal";

const colors = [
  ["Violet", "#8b5cf6"], ["Azure", "#3182ed"], ["Mint", "#0caa89"],
  ["Rose", "#e45285"], ["Amber", "#e28724"],
];

function Presence({ id }: { id: string }) {
  const marker = useRef<HTMLSpanElement>(null);
  const [names, setNames] = useState<string[]>([]);
  useEffect(() => {
    if (!marker.current || typeof IntersectionObserver === "undefined") return;
    const controller = new AbortController();
    let pending = false;
    let visible = false;
    let last = 0;
    async function refresh() {
      if (pending || !visible || document.hidden || Date.now() - last < 15000) return;
      pending = true;
      last = Date.now();
      try {
        const data = await apiFetch<string[]>("/api/projects/" + encodeURIComponent(id) + "/presence", {
          signal: controller.signal,
        });
        if (Array.isArray(data)) setNames(data);
      } catch {
        setNames([]);
      } finally {
        pending = false;
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      void refresh();
    });
    observer.observe(marker.current);
    document.addEventListener("visibilitychange", refresh);
    const timer = window.setInterval(refresh, 20000);
    return () => {
      observer.disconnect();
      controller.abort();
      document.removeEventListener("visibilitychange", refresh);
      clearInterval(timer);
    };
  }, [id]);
  return <span ref={marker} className="presence" title={names.join(", ")}>
    {names.length > 0 && <><i />{names[0]}{names.length > 1 && " +" + (names.length - 1)} online</>}
  </span>;
}

export function WorkspaceCard({ project, prefs, update, remove }: {
  project: Project;
  prefs: Preferences;
  update: (patch: Preferences) => void;
  remove: () => void;
}) {
  const [choosing, setChoosing] = useState(false);
  const actions = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!choosing) return;
    const dismiss = (e: Event) => {
      if (e.target instanceof Node && !actions.current?.contains(e.target)) setChoosing(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [choosing]);
  const template = getTemplateById(project.templateId || "blank");
  const file = template.files.find(f => f.isEntrypoint) ?? template.files[0];
  const color = colors[prefs.color ?? project.title.charCodeAt(0) % colors.length] || colors[0];
  return (
    <article className="workspace" style={{ "--tint": color[1] } as CSSProperties}>
      <div className="workspace-head">
        <TemplateIcon icon={template.icon} className="size-5 shrink-0" />
        <span className="truncate text-xs">{template.name}</span>
        <span className="ml-auto"><RoleBadge role={project.role} /></span>
        <button aria-label={"Star " + project.title} aria-pressed={!!prefs.starred}
          title={prefs.starred ? "Remove star" : "Star project"} onClick={() => update({ starred: !prefs.starred })}>
          <Star size={16} />
        </button>
      </div>
      <h2 className="truncate font-display text-xl">
        <Link title={project.title} to={"/projects/" + project.id}>{project.title}</Link>
      </h2>
      <div className="workspace-preview">
        {file ? <>
          <small className="block truncate">Starter · {file.path}</small>
          {file.content.split("\n").filter(l => l.trim()).slice(0, 3).map((line, i) =>
            <div key={i} className="truncate"><span>{i + 1}</span>{line}</div>)}
        </> : <div className="blank-art" aria-label="Custom workspace">{"{ }"}</div>}
      </div>
      <div className="workspace-meta">
        <ProjectMembersBadge projectId={project.id} />
        <Presence id={project.id} />
        <time className="ml-auto shrink-0" dateTime={project.updatedAt}>Updated {formatDate(project.updatedAt)}</time>
      </div>
      <div className="workspace-actions" ref={actions} onKeyDown={e => { if (e.key === "Escape") setChoosing(false); }}>
        <button title={prefs.pinned ? "Unpin" : "Pin to top"} aria-label={"Pin " + project.title}
          aria-pressed={!!prefs.pinned} onClick={() => update({ pinned: !prefs.pinned })}><Pin size={15} /></button>
        <button title="Project colour" aria-label={"Colour for " + project.title} aria-expanded={choosing}
          onClick={() => setChoosing(!choosing)}><Palette size={15} /></button>
        {choosing && <div className="swatches">
          {colors.map(([name, hex], i) => <button key={name} aria-label={name} title={name}
            style={{ background: hex }} onClick={() => { update({ color: i }); setChoosing(false); }} />)}
        </div>}
        {project.role === "OWNER" && <button title="Delete project" aria-label={"Delete " + project.title}
          onClick={remove}><Trash2 size={15} /></button>}
        <span className="ml-auto inline-flex items-center gap-1 font-semibold text-accent-indigo">
          Open Studio <ArrowUpRight size={15} />
        </span>
      </div>
    </article>
  );
}
