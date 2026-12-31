import type { Role } from "../api/types";

const LABELS: Record<Role, string> = {
  OWNER: "Owner",
  EDITOR: "Editor",
  VIEWER: "Viewer",
};

const STYLES: Record<Role, string> = {
  OWNER: "border-[#c4b5fd] bg-[#ece9fd] text-[#5b21b6]",
  EDITOR: "border-[#a7f3d0] bg-[#ecfdf5] text-[#047857]",
  VIEWER: "border-[#d5cfef] bg-[#f4f3fb] text-[#686082]",
};

export default function RoleBadge({ role }: { role: Role }) {
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${STYLES[role]}`}
    >
      {LABELS[role]}
    </span>
  );
}
