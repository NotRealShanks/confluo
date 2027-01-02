import { useEffect, useState } from "react";
import { Check, Laptop, RefreshCw, Smartphone } from "lucide-react";
import { getSessions, revokeOtherSessions, revokeSession, type UserSession } from "../api/auth";

type Target = { kind: "one"; session: UserSession } | { kind: "others" };

export function DeviceSessions() {
  const [sessions, setSessions] = useState<UserSession[]>();
  const [attempt, setAttempt] = useState(0);
  const [loadError, setLoadError] = useState(false);
  const [target, setTarget] = useState<Target | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    getSessions().then(data => {
      if (active) setSessions(data);
    }).catch(() => {
      if (active) setLoadError(true);
    });
    return () => { active = false; };
  }, [attempt]);

  function refresh() {
    setLoadError(false);
    setError("");
    setSessions(undefined);
    setAttempt(n => n + 1);
  }

  function confirm(next: Target | null) {
    setTarget(next);
    setNotice("");
    setError("");
  }

  async function signOut() {
    if (!target || pending) return;
    setPending(true);
    setError("");
    try {
      if (target.kind === "one") await revokeSession(target.session.id);
      else await revokeOtherSessions();
      setNotice(target.kind === "one" ? "Device signed out." : "Other devices signed out.");
      setTarget(null);
      refresh();
    } catch {
      setError("Couldn’t sign out. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  const loading = !sessions && !loadError;
  const active = sessions?.filter(s => s.status === "ACTIVE") ?? [];
  const history = sessions?.filter(s => s.status !== "ACTIVE") ?? [];
  const others = active.filter(s => !s.current);

  function row(session: UserSession) {
    const Icon = /mobile|iphone|android|ipad/i.test(session.deviceInfo) ? Smartphone : Laptop;
    const label = session.deviceInfo || "Web browser";
    const last = new Date(session.lastUsedAt || session.createdAt);
    return <div className="device-row" key={session.id}>
      <Icon size={20} />
      <div>
        <strong>{label}</strong>
        {session.current && session.status === "ACTIVE" && <span className="here">This device</span>}
        <p>{session.ipAddress && session.ipAddress + " · "}
          {session.status !== "ACTIVE" && (session.status === "REVOKED" ? "Signed out · " : "Replaced · ")}
          {Number.isFinite(last.getTime()) && "Last active " + last.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
        </p>
      </div>
      {!session.current && session.status === "ACTIVE" &&
        <button className="account-btn" aria-label={"Sign out " + label} disabled={!!target}
          onClick={() => confirm({ kind: "one", session })}>Sign out</button>}
    </div>;
  }

  return <div className="account-body">
    <div className="account-field">
      <h2 id="settings-title">Devices</h2>
      <button className="account-btn" disabled={loading || !!target} onClick={() => { setNotice(""); refresh(); }}>
        <RefreshCw size={14} className={loading ? "motion-safe:animate-spin" : ""} />
        {loadError ? "Retry" : "Refresh"}
      </button>
    </div>
    <p>Review where you’re signed in and sign out devices you no longer use.</p>
    {notice && <span role="status"><Check size={16} />{notice}</span>}
    {loadError && <p role="alert">We couldn’t load your devices. Check your connection and retry.</p>}
    {loading && <div role="status" aria-label="Loading devices" className="device-loading motion-safe:animate-pulse" />}
    {sessions && <>
      <h3>Active sessions ({active.length})</h3>
      {active.length === 0 && <p>No active sessions found.</p>}
      {active.map(row)}
      {others.length > 0 && !target && <div className="account-actions">
        <button className="account-btn danger" onClick={() => confirm({ kind: "others" })}>
          Sign out all other devices
        </button>
      </div>}
      {target && <div className="device-confirm" role="group" aria-label="Confirm sign out"
        onKeyDown={event => { if (event.key === "Escape" && !pending) confirm(null); }}>
        <strong>Sign out {target.kind === "one" ? target.session.deviceInfo || "this browser session" : "all other devices"}?</strong>
        <p>You’ll stay signed in on this device.</p>
        {error && <p role="alert">{error}</p>}
        <div className="account-actions">
          <button autoFocus className="account-btn" disabled={pending} onClick={() => confirm(null)}>Cancel</button>
          <button className="account-btn danger" disabled={pending} onClick={signOut}>
            {pending ? "Signing out…" : "Confirm sign out"}
          </button>
        </div>
      </div>}
      {history.length > 0 && <details className="account-history">
        <summary>Past sessions ({history.length})</summary>
        {history.map(row)}
      </details>}
    </>}
  </div>;
}
