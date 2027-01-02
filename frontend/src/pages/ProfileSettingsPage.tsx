import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import {
  ArrowLeft, ArrowUpRight, BookOpen, Check, ChevronDown, CodeXml,
  Fingerprint, Mail, MonitorSmartphone, Palette, UserRound,
} from "lucide-react";
import { updateProfile } from "../api/auth";
import { ApiError } from "../api/client";
import { useAuth } from "../auth/context";
import AppShell from "../components/AppShell";
import UserAvatar from "../components/UserAvatar";
import { DeviceSessions } from "../settings/DeviceSessions";
import { Appearance, EditorPreferences } from "../settings/Preferences";
import "./account.css";

const sections = [
  ["profile", "Profile", UserRound],
  ["appearance", "Appearance", Palette],
  ["editor", "Editor", CodeXml],
  ["sessions", "Devices", MonitorSmartphone],
  ["capabilities", "Workspace guide", BookOpen],
] as const;

const guide = [
  ["Start a project", "Choose a template or a blank workspace. Preview starter files and select any available dependencies before creating your project."],
  ["Invite and manage collaborators", "Open Share in your project to invite teammates or create guest links. Owners can change roles and remove members. Editors can change code, while viewers have read-only access."],
  ["Code and review together", "Select a line in the editor gutter to start a discussion. Follow a teammate’s cursor or resolve a thread after reviewing a change."],
  ["Use Git", "Open Source Control to connect a remote repository, switch branches, stage files and commit. Discarding changes removes uncommitted edits."],
  ["Remove a workspace", "Only owners can delete a project. Use the trash icon on its dashboard card or the danger zone in the editor settings. Deleting a project also removes its shared files and guest links."],
] as const;

export default function ProfileSettingsPage() {
  const { user, updateUser } = useAuth();
  const [params] = useSearchParams();
  const section = sections.find(([id]) => id === params.get("tab"))?.[0] ?? "profile";
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  if (!user) return null;

  const name = draft ?? user.name;
  const cleaned = name.trim();
  const dirty = cleaned !== user.name;
  const preview = { ...user, name: cleaned || user.name };

  function edit(value: string | null) {
    setDraft(value);
    setSaved(false);
    setError("");
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (saving || !dirty) return;
    if (!cleaned || cleaned.length > 100) {
      setError("Enter a name between 1 and 100 characters.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      updateUser(await updateProfile(cleaned));
      setDraft(null);
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof ApiError
        ? cause.fieldErrors.name ?? cause.message
        : "We couldn’t save your name. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell wide>
      <div className="account">
        <Link to="/dashboard" className="account-back"><ArrowLeft size={15} /> Dashboard</Link>
        <h1>Settings</h1>
        <div className="account-layout">
          <nav aria-label="Account settings">
            {sections.map(([id, label, Icon]) => (
              <Link key={id} to={id === "profile" ? "/settings/profile" : "?tab=" + id}
                aria-description={id === "profile" && dirty ? "Unsaved changes" : undefined}
                aria-current={id === section ? "page" : undefined}>
                <Icon size={17} />{label}
                {id === "profile" && dirty && <span className="draft-dot" aria-hidden="true" />}
              </Link>
            ))}
          </nav>
          <section className="account-pane" key={section} aria-labelledby="settings-title">
            {section === "profile" && <>
              <div className="account-banner" aria-hidden="true">
                <svg viewBox="0 0 800 120" preserveAspectRatio="none">
                  {Array.from({ length: 20 }, (_, i) =>
                    <path key={i} d={`M-20 ${110 + i * 3} C200 ${-60 + i * 6} 380 ${255 - i * 7} 575 ${75 - i * 4} S765 ${-20 + i * 9} 840 ${35 + i * 5}`} />)}
                </svg>
              </div>
              <div className="account-body">
                <div className="identity">
                  <UserAvatar user={preview} className="identity-photo" />
                  <Link to="/profile" className="account-btn">View profile <ArrowUpRight size={15} /></Link>
                </div>
                <h2 id="settings-title">{preview.name}</h2>
                {dirty && <p>Preview · Save to update your profile.</p>}
                <form onSubmit={save}>
                  <div className="account-field">
                    <label htmlFor="display-name">Display name</label>
                    <span>{name.length} / 100</span>
                  </div>
                  <input id="display-name" value={name} maxLength={100} autoComplete="name"
                    aria-describedby="name-hint" aria-invalid={!!error} disabled={saving}
                    onChange={event => edit(event.target.value)} />
                  <p id="name-hint">Teammates see this name in the editor and in discussions.</p>
                  <dl>
                    <div><dt><Mail size={16} />Email address</dt><dd>{user.email}</dd></div>
                    <div><dt><Fingerprint size={16} />Sign-in method</dt>
                      <dd className="capitalize">{user.provider.toLowerCase() === "github" ? "GitHub" : user.provider}</dd>
                    </div>
                  </dl>
                  {error && <p role="alert">{error}</p>}
                  <div className="account-actions">
                    {saved && <span role="status"><Check size={16} />Profile saved</span>}
                    {dirty && <button type="button" className="account-btn" disabled={saving}
                      onClick={() => edit(null)}>Discard changes</button>}
                    <button className="account-btn primary" disabled={saving || !dirty}>
                      {saving ? "Saving…" : "Save changes"}
                    </button>
                  </div>
                </form>
              </div>
            </>}
            {section === "appearance" && <Appearance />}
            {section === "editor" && <EditorPreferences />}
            {section === "sessions" && <DeviceSessions />}
            {section === "capabilities" && <div className="account-body">
              <h2 id="settings-title">Workspace guide</h2>
              <p>What you can add, edit and remove depends on your project role.</p>
              <div className="account-guide">
                {guide.map(([title, body]) => <details key={title}>
                  <summary>{title}<ChevronDown size={16} /></summary>
                  <p>{body}</p>
                </details>)}
              </div>
              <Link className="account-btn" to="/projects/new">Browse templates <ArrowUpRight size={15} /></Link>
            </div>}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
