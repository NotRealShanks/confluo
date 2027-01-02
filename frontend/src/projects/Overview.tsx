import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowUpRight, Activity } from "lucide-react";
import type { Project } from "../api/types";
import { fetchProjectActivities, type ProjectActivity } from "../api/activity";
import { dayKey } from "./personal";
import { formatDate } from "../lib/format";

const verbs = {
  MEMBER_INVITED: "invited",
  MEMBER_JOINED: "joined",
  MEMBER_LEFT: "left",
  MEMBER_REMOVED: "removed",
  MEMBER_ROLE_UPDATED: "changed access for",
};

export function ActivityFeed({ projects }: { projects: Project[] }) {
  const [selected, select] = useState("");
  const id = projects.find(p => p.id === selected)?.id || projects[0]?.id;
  const [result, setResult] = useState<{ project: string; events: ProjectActivity[] | null }>();
  const events = result?.project === id ? result?.events : undefined;
  useEffect(() => {
    if (!id) return;
    let active = true;
    fetchProjectActivities(id, 0, 5).then(page => {
      if (active) setResult({ project: id, events: page.activities });
    }).catch(() => { if (active) setResult({ project: id, events: null }); });
    return () => { active = false; };
  }, [id]);
  if (!id) return null;
  return <section className="team-feed">
    <h2 className="flex items-center gap-2 font-semibold"><Activity size={15} /> Team activity</h2>
    <select value={id} aria-label="Team activity project" onChange={e => select(e.target.value)}>
      {projects.map(p => <option key={p.id} value={p.id}>{p.title} · {p.role.toLowerCase()}</option>)}
    </select>
    <div aria-live="polite">
      {events === undefined ? "Loading…" : events === null ? "Activity unavailable" :
        events.length ? events.map(event => <p key={event.id}>
          {event.actorName} {verbs[event.actionType]} {event.targetUserName !== event.actorName && event.targetUserName}
          <time className="block" dateTime={event.timestamp}>{formatDate(event.timestamp)}</time>
        </p>) : "No team changes yet."}
    </div>
  </section>;
}

export function Heatmap({ days }: { days: Record<string, number> }) {
  const dates = Array.from({ length: 84 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - 83 + i);
    return { date, minutes: days[dayKey(date)] || 0 };
  });
  const total = dates.filter(d => d.minutes).length;
  return <figure className="coding-days">
    <figcaption><strong>{total} coding {total === 1 ? "day" : "days"}</strong><br/>12 weeks · this browser</figcaption>
    <div aria-hidden="true">{dates.map(({ date, minutes }) =>
      <i key={dayKey(date)} title={date.toLocaleDateString() + " · " + minutes + " active min"}
        style={minutes ? { background: "#8b5cf6", opacity: Math.min(1, .45 + minutes / 60) } : undefined} />)}
    </div>
  </figure>;
}

export function Resume({ projects }: { projects: Project[] }) {
  if (!projects.length) return null;
  return <div className="resume">
    <h2>Continue where you left off</h2>
    {projects.map(p => <Link key={p.id} to={"/projects/" + p.id}>
      <span className="truncate">{p.title}</span><ArrowUpRight size={15} className="shrink-0" />
    </Link>)}
  </div>;
}
