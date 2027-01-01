import { Link } from "react-router";
import AppShell from "../components/AppShell";
import UserAvatar from "../components/UserAvatar";
import { useAuth } from "../auth/context";
import { ShieldCheck, ArrowRight } from "lucide-react";

export default function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <AppShell>
      <section className="mx-auto max-w-2xl rounded-2xl border border-[#d5cfef] bg-white p-6 sm:p-8 shadow-[0_12px_36px_rgba(25,16,52,0.06)]">
        <div className="flex items-start gap-4 pb-6 border-b border-[#e4dff5]">
          <UserAvatar user={user} className="h-16 w-16 border border-[#d5cfef]" />
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-medium tracking-[-0.025em] text-[#191034]">
              {user.name}
            </h1>
            <p className="mt-1 font-mono text-xs text-[#686082]">{user.email}</p>
            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#a7f3d0] bg-[#ecfdf5] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#047857]">
              <ShieldCheck size={12} />
              <span>Verified Account</span>
            </div>
          </div>
        </div>

        <dl className="mt-6 divide-y divide-[#e4dff5] border-y border-[#e4dff5] font-mono text-xs">
          <div className="flex flex-wrap justify-between items-center gap-2 py-3">
            <dt className="text-[#686082]">Authentication Provider</dt>
            <dd className="font-semibold capitalize text-[#191034]">{user.provider}</dd>
          </div>
          <div className="flex flex-wrap justify-between items-center gap-2 py-3">
            <dt className="text-[#686082]">Account Email</dt>
            <dd className="font-medium text-[#191034] break-all">{user.email}</dd>
          </div>
          <div className="flex flex-wrap justify-between items-center gap-2 py-3">
            <dt className="text-[#686082]">Developer UID</dt>
            <dd className="font-medium text-[#847ba0] break-all">{user.id}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/settings/profile"
            className="confluo-press group inline-flex items-center gap-1.5 rounded-xl border border-[#7c3aed] bg-[#7c3aed] px-4 py-2 font-mono text-xs font-semibold text-white hover:bg-[#6d28d9] hover:shadow-[0_8px_20px_rgba(124,58,237,0.25)]"
          >
            <span>Edit Profile Settings</span>
            <ArrowRight size={13} className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>

          <Link
            to="/dashboard"
            className="confluo-press font-mono text-xs text-[#686082] hover:text-[#191034]"
          >
            ← Back to workspaces
          </Link>
        </div>
      </section>
    </AppShell>
  );
}
