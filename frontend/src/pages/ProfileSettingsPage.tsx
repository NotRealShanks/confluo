import { useState, useEffect, type FormEvent } from "react";
import { Link } from "react-router";
import AppShell from "../components/AppShell";
import UserAvatar from "../components/UserAvatar";
import { updateProfile, getSessions, revokeSession, revokeOtherSessions, type UserSession } from "../api/auth";
import { ApiError } from "../api/client";
import { useAuth } from "../auth/context";
import {
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Laptop,
  Smartphone,
  Shield,
  ShieldCheck,
  Trash2,
  LogOut,
  PlusCircle,
  Edit3,
  Layers,
  Sparkles,
  Info,
  Clock,
  MapPin,
  RefreshCw,
} from "lucide-react";

type SettingsTab = "profile" | "sessions" | "capabilities";

export default function ProfileSettingsPage() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");

  // Profile Form State
  const [name, setName] = useState(user?.name ?? "");
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  // Sessions State
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [sessionActionPending, setSessionActionPending] = useState(false);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  const fetchSessions = async () => {
    setLoadingSessions(true);
    setSessionNotice(null);
    try {
      const data = await getSessions();
      setSessions(data);
    } catch {
      // fallback
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    if (activeTab === "sessions") {
      void fetchSessions();
    }
  }, [activeTab]);

  const handleRevokeSession = async (sessionId: string) => {
    setSessionActionPending(true);
    setSessionNotice(null);
    try {
      await revokeSession(sessionId);
      setSessionNotice("Device session was successfully terminated.");
      await fetchSessions();
    } catch {
      setSessionNotice("Failed to revoke session. Please try again.");
    } finally {
      setSessionActionPending(false);
    }
  };

  const handleRevokeOtherSessions = async () => {
    setSessionActionPending(true);
    setSessionNotice(null);
    try {
      await revokeOtherSessions();
      setSessionNotice("All other device sessions were terminated.");
      await fetchSessions();
    } catch {
      setSessionNotice("Failed to revoke sessions.");
    } finally {
      setSessionActionPending(false);
    }
  };

  if (!user) return null;

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (pending) return;
    const cleaned = name.trim();
    if (!cleaned || cleaned.length > 100) {
      setError("Display name must be between 1 and 100 characters.");
      return;
    }
    setPending(true);
    setError("");
    setNotice("");
    try {
      updateUser(await updateProfile(cleaned));
      setNotice("Profile updated successfully.");
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.fieldErrors.name ?? cause.message
          : "Could not save your profile. Please try again."
      );
    } finally {
      setPending(false);
    }
  };

  const getDeviceIcon = (deviceInfo: string) => {
    const lower = deviceInfo.toLowerCase();
    if (lower.includes("mobile") || lower.includes("iphone") || lower.includes("android")) {
      return <Smartphone className="h-5 w-5 text-[#686082]" />;
    }
    return <Laptop className="h-5 w-5 text-[#686082]" />;
  };

  return (
    <AppShell wide>
      <div className="mx-auto max-w-4xl">
      {/* Top Breadcrumb Navigation */}
      <div className="flex items-center justify-between pb-4 border-b border-[#e4dff5]">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#686082] hover:text-[#191034] transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to Dashboard</span>
        </Link>
        <div className="flex items-center gap-2 font-mono text-xs text-[#847ba0]">
          <Sparkles size={13} className="text-[#7c3aed]" />
          <span>Account & Security Console</span>
        </div>
      </div>

      {/* Main Header */}
      <div className="mt-6 mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[#191034]">
          Account & Workspace Settings
        </h1>
        <p className="mt-1.5 text-sm text-[#686082]">
          Manage your personal collaborator profile, active device sessions, and platform capabilities.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-[#e4dff5] mb-6 overflow-x-auto whitespace-nowrap">
        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`px-4 py-2.5 font-mono text-xs font-medium border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === "profile"
              ? "border-[#7c3aed] text-[#191034] font-semibold"
              : "border-transparent text-[#686082] hover:text-[#191034]"
          }`}
        >
          <UserAvatar user={user} className="h-4 w-4" />
          <span>Profile & Account</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("sessions")}
          className={`px-4 py-2.5 font-mono text-xs font-medium border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === "sessions"
              ? "border-[#7c3aed] text-[#191034] font-semibold"
              : "border-transparent text-[#686082] hover:text-[#191034]"
          }`}
        >
          <Shield className="h-3.5 w-3.5 text-[#059669]" />
          <span>Active Device Sessions</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("capabilities")}
          className={`px-4 py-2.5 font-mono text-xs font-medium border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === "capabilities"
              ? "border-[#7c3aed] text-[#191034] font-semibold"
              : "border-transparent text-[#686082] hover:text-[#191034]"
          }`}
        >
          <Layers className="h-3.5 w-3.5 text-[#7c3aed]" />
          <span>What You Can Add, Edit & Remove</span>
        </button>
      </div>

      {/* Tab 1: Profile & Identity */}
      {activeTab === "profile" && (
        <section className="w-full rounded-2xl border border-[#d5cfef] bg-white p-6 sm:p-8 shadow-[0_12px_36px_rgba(25,16,52,0.05)]">
          <div className="pb-4 border-b border-[#e4dff5]">
            <h2 className="font-display text-xl font-medium tracking-[-0.02em] text-[#191034]">
              Personal Identity
            </h2>
            <p className="mt-1 text-xs text-[#686082]">
              Update your public collaborator identity and preferences.
            </p>
          </div>

          <form className="mt-6 space-y-5" onSubmit={save}>
            <div className="flex items-center gap-4 rounded-xl border border-[#e4dff5] bg-[#f4f3fb] p-3.5">
              <UserAvatar user={user} className="h-12 w-12 border border-[#d5cfef]" />
              <div className="text-xs font-mono">
                <span className="font-semibold text-[#191034]">Collaborator Avatar</span>
                <p className="text-[#686082] text-[11px] mt-0.5">
                  Synchronized with your {user.provider} credentials.
                </p>
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs font-medium text-[#191034] mb-1.5">
                Display Name
              </label>
              <input
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setError("");
                }}
                maxLength={100}
                autoComplete="name"
                placeholder="Your name"
                className="block w-full rounded-xl border border-[#d5cfef] bg-white px-3.5 py-2.5 font-mono text-xs text-[#191034] placeholder-[#847ba0] focus:border-[#7c3aed] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/20 transition-colors"
              />
            </div>

            <div>
              <label className="block font-mono text-xs font-medium text-[#686082] mb-1.5">
                Email Address (Read-only)
              </label>
              <input
                value={user.email}
                readOnly
                className="block w-full cursor-not-allowed rounded-xl border border-[#e4dff5] bg-[#f4f3fb] px-3.5 py-2.5 font-mono text-xs text-[#686082]"
              />
            </div>

            <div>
              <label className="block font-mono text-xs font-medium text-[#686082] mb-1.5">
                Authentication Provider
              </label>
              <input
                value={user.provider}
                readOnly
                className="block w-full cursor-not-allowed rounded-xl border border-[#e4dff5] bg-[#f4f3fb] px-3.5 py-2.5 font-mono text-xs capitalize text-[#686082]"
              />
            </div>

            {error && (
              <div role="alert" className="flex items-center gap-2 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-3 font-mono text-xs text-[#dc2626]">
                <AlertCircle size={14} />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div role="status" className="flex items-center gap-2 rounded-xl border border-[#a7f3d0] bg-[#ecfdf5] p-3 font-mono text-xs text-[#047857]">
                <CheckCircle2 size={14} />
                <span>{notice}</span>
              </div>
            )}

            <div className="pt-2 flex items-center justify-between">
              <button
                type="submit"
                disabled={pending}
                className="confluo-press rounded-xl border border-[#7c3aed] bg-[#7c3aed] text-white px-5 py-2 font-mono text-xs font-semibold hover:bg-[#6d28d9] hover:shadow-[0_8px_20px_rgba(124,58,237,0.25)] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {pending ? "Saving…" : "Save Profile"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Tab 2: Active Sessions & Devices */}
      {activeTab === "sessions" && (
        <section className="w-full rounded-2xl border border-[#d5cfef] bg-white p-6 sm:p-8 shadow-[0_12px_36px_rgba(25,16,52,0.05)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#e4dff5]">
            <div>
              <h2 className="font-display text-xl font-medium tracking-[-0.02em] text-[#191034] flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#059669]" />
                <span>Where You're Logged In</span>
              </h2>
              <p className="mt-1 text-xs text-[#686082]">
                Inspect and manage all active browser sessions and devices registered to your account.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchSessions}
                disabled={loadingSessions}
                title="Refresh sessions"
                className="p-2 rounded-xl border border-[#d5cfef] bg-white text-[#514969] hover:text-[#191034] hover:bg-[#f4f3fb] transition-colors cursor-pointer"
              >
                <RefreshCw size={14} className={loadingSessions ? "animate-spin" : ""} />
              </button>

              <button
                type="button"
                onClick={handleRevokeOtherSessions}
                disabled={sessionActionPending || sessions.filter((s) => !s.current && s.status === "ACTIVE").length === 0}
                className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3 py-1.5 font-mono text-xs text-[#dc2626] hover:bg-[#fee2e2] hover:border-[#fca5a5] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                Revoke All Other Devices
              </button>
            </div>
          </div>

          {sessionNotice && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#a7f3d0] bg-[#ecfdf5] p-3 font-mono text-xs text-[#047857]">
              <CheckCircle2 size={14} />
              <span>{sessionNotice}</span>
            </div>
          )}

          {/* Sessions List */}
          <div className="mt-6 space-y-3">
            {loadingSessions ? (
              <div className="py-8 text-center font-mono text-xs text-[#847ba0]">
                Loading recognized device sessions…
              </div>
            ) : sessions.length === 0 ? (
              <div className="py-8 text-center font-mono text-xs text-[#847ba0]">
                No active device sessions found.
              </div>
            ) : (
              sessions.map((sess) => {
                const isActive = sess.status === "ACTIVE";
                return (
                  <div
                    key={sess.id}
                    className={`rounded-xl border p-4 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      sess.current
                        ? "border-[#a7f3d0] bg-[#ecfdf5]/70"
                        : isActive
                        ? "border-[#e4dff5] bg-[#f9f8fd]"
                        : "border-[#e4dff5]/60 bg-[#f4f3fb]/40 opacity-60"
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="p-2.5 rounded-xl border border-[#d5cfef] bg-white shrink-0 mt-0.5">
                        {getDeviceIcon(sess.deviceInfo)}
                      </div>
                      <div className="space-y-1 font-mono text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#191034]">
                            {sess.deviceInfo || "Web Browser"}
                          </span>
                          {sess.current && (
                            <span className="rounded-full bg-[#ecfdf5] border border-[#a7f3d0] px-2 py-0.5 text-[10px] text-[#047857] font-semibold">
                              This Device
                            </span>
                          )}
                          {!isActive && (
                            <span className="rounded-full bg-[#ece9fd] px-2 py-0.5 text-[10px] text-[#686082]">
                              {sess.status.toLowerCase()}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#686082]">
                          {sess.ipAddress && (
                            <span className="flex items-center gap-1">
                              <MapPin size={11} className="text-[#847ba0]" />
                              <span>{sess.ipAddress}</span>
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Clock size={11} className="text-[#847ba0]" />
                            <span>
                              {sess.current ? "Active now" : `Last active ${new Date(sess.lastUsedAt || sess.createdAt).toLocaleDateString()}`}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {!sess.current && isActive && (
                      <button
                        type="button"
                        onClick={() => handleRevokeSession(sess.id)}
                        disabled={sessionActionPending}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#d5cfef] bg-white px-3 py-1.5 font-mono text-xs text-[#514969] hover:text-[#dc2626] hover:border-[#fecaca] hover:bg-[#fef2f2] disabled:opacity-40 transition-colors cursor-pointer"
                      >
                        <LogOut size={13} />
                        <span>Sign Out Device</span>
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Security Guarantee Note */}
          <div className="mt-6 rounded-xl border border-[#e4e7d4] bg-[#f4f6eb] p-4 font-mono text-xs text-[#514969] flex items-start gap-3">
            <Info size={16} className="text-[#059669] shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-[#191034]">Device Security Policy:</span>
              <p className="mt-0.5 text-[11px] text-[#686082] leading-relaxed">
                Confluo enforces single active device sessions with cryptographically hashed opaque refresh tokens,
                token rotation, and instant SSE push displacement when another browser signs in.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Tab 3: Platform Capabilities Guide (What You Can Add, Edit, Remove) */}
      {activeTab === "capabilities" && (
        <section className="w-full space-y-6">
          {/* Card: What You Can Add */}
          <div className="rounded-2xl border border-[#d5cfef] bg-white p-6 shadow-[0_8px_28px_rgba(25,16,52,0.04)]">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#e4dff5]">
              <div className="p-2 rounded-xl bg-[#ecfdf5] text-[#059669] border border-[#a7f3d0]">
                <PlusCircle size={16} />
              </div>
              <div>
                <h3 className="font-display text-base font-medium text-[#191034]">What You Can Add</h3>
                <p className="text-[11px] text-[#686082]">
                  Capabilities, integrations, and starter assets you can introduce into your workspace.
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
              <div className="rounded-xl border border-[#e4dff5] bg-[#f9f8fd] p-3.5">
                <span className="font-semibold text-[#191034] block">1. Modern Starter Templates</span>
                <p className="text-[11px] text-[#686082] mt-1 leading-relaxed">
                  Boot up clean starter workspaces for React (TS/JS), Vue 3, Angular 19, Node/Express, and Vanilla Web.
                </p>
              </div>

              <div className="rounded-xl border border-[#e4dff5] bg-[#f9f8fd] p-3.5">
                <span className="font-semibold text-[#191034] block">2. npm Dependencies</span>
                <p className="text-[11px] text-[#686082] mt-1 leading-relaxed">
                  Inject frontend and backend packages (Tailwind, Lucide, Axios, Zustand, Framer Motion) directly into your package.json.
                </p>
              </div>

              <div className="rounded-xl border border-[#e4dff5] bg-[#f9f8fd] p-3.5">
                <span className="font-semibold text-[#191034] block">3. Remote Git Repositories</span>
                <p className="text-[11px] text-[#686082] mt-1 leading-relaxed">
                  Link an external GitHub or GitLab repository to push and pull collaborative commits using Personal Access Tokens.
                </p>
              </div>

              <div className="rounded-xl border border-[#e4dff5] bg-[#f9f8fd] p-3.5">
                <span className="font-semibold text-[#191034] block">4. Live Collaborators & Roles</span>
                <p className="text-[11px] text-[#686082] mt-1 leading-relaxed">
                  Invite teammates by email with granular role permissions: Owner, Editor, or Viewer.
                </p>
              </div>
            </div>
          </div>

          {/* Card: What You Can Edit */}
          <div className="rounded-2xl border border-[#d5cfef] bg-white p-6 shadow-[0_8px_28px_rgba(25,16,52,0.04)]">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#e4dff5]">
              <div className="p-2 rounded-xl bg-[#f4f3fb] text-[#7c3aed] border border-[#d5cfef]">
                <Edit3 size={16} />
              </div>
              <div>
                <h3 className="font-display text-base font-medium text-[#191034]">What You Can Edit</h3>
                <p className="text-[11px] text-[#686082]">
                  Customizable parameters, code styling, and development settings.
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
              <div className="rounded-xl border border-[#e4dff5] bg-[#f9f8fd] p-3.5">
                <span className="font-semibold text-[#191034] block">1. Display Name & Avatar</span>
                <p className="text-[11px] text-[#686082] mt-1 leading-relaxed">
                  Customize your collaborator handle and display preferences across the live room.
                </p>
              </div>

              <div className="rounded-xl border border-[#e4dff5] bg-[#f9f8fd] p-3.5">
                <span className="font-semibold text-[#191034] block">2. Monaco Editor Themes & Fonts</span>
                <p className="text-[11px] text-[#686082] mt-1 leading-relaxed">
                  Switch between VS Code Dark+, GitHub Dark, One Dark Pro, Dracula; customize font family and tab size.
                </p>
              </div>

              <div className="rounded-xl border border-[#e4dff5] bg-[#f9f8fd] p-3.5">
                <span className="font-semibold text-[#191034] block">3. Git Branches & Staged Files</span>
                <p className="text-[11px] text-[#686082] mt-1 leading-relaxed">
                  Create branches, stage or unstage changes, and craft commit messages right in the integrated Source Control pane.
                </p>
              </div>

              <div className="rounded-xl border border-[#e4dff5] bg-[#f9f8fd] p-3.5">
                <span className="font-semibold text-[#191034] block">4. Collaborative Code & Comments</span>
                <p className="text-[11px] text-[#686082] mt-1 leading-relaxed">
                  Real-time multi-cursor editing, inline code review discussions, and unresolved feedback threads.
                </p>
              </div>
            </div>
          </div>

          {/* Card: What You Can Remove */}
          <div className="rounded-2xl border border-[#d5cfef] bg-white p-6 shadow-[0_8px_28px_rgba(25,16,52,0.04)]">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#e4dff5]">
              <div className="p-2 rounded-xl bg-[#fef2f2] text-[#dc2626] border border-[#fecaca]">
                <Trash2 size={16} />
              </div>
              <div>
                <h3 className="font-display text-base font-medium text-[#191034]">What You Can Remove</h3>
                <p className="text-[11px] text-[#686082]">
                  Disconnection, member removal, and safe project deletion safeguards.
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
              <div className="rounded-xl border border-[#e4dff5] bg-[#f9f8fd] p-3.5">
                <span className="font-semibold text-[#191034] block">1. Sign Out Remote Devices</span>
                <p className="text-[11px] text-[#686082] mt-1 leading-relaxed">
                  Terminate unrecognized or old device sessions instantly via the Active Device Sessions tab.
                </p>
              </div>

              <div className="rounded-xl border border-[#e4dff5] bg-[#f9f8fd] p-3.5">
                <span className="font-semibold text-[#191034] block">2. Revoke Project Collaborators</span>
                <p className="text-[11px] text-[#686082] mt-1 leading-relaxed">
                  Remove project members and revoke their Liveblocks collaborative room access instantly.
                </p>
              </div>

              <div className="rounded-xl border border-[#e4dff5] bg-[#f9f8fd] p-3.5">
                <span className="font-semibold text-[#191034] block">3. Discard Working Tree Changes</span>
                <p className="text-[11px] text-[#686082] mt-1 leading-relaxed">
                  Revert uncommitted modifications to match the clean HEAD branch state.
                </p>
              </div>

              <div className="rounded-xl border border-[#e4dff5] bg-[#f9f8fd] p-3.5">
                <span className="font-semibold text-[#191034] block">4. Danger Zone: Delete Workspace</span>
                <p className="text-[11px] text-[#686082] mt-1 leading-relaxed">
                  Project Owners can permanently delete workspaces after confirming with exact project title matching.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
      </div>
    </AppShell>
  );
}
