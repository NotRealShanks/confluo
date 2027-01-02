import { Moon, Sun } from "lucide-react";
import { useSettings } from "../settings/useSettings";

export function ThemeToggle() {
  const { settings, updateSetting } = useSettings();
  const dark = settings.siteTheme === "dark";
  const label = dark ? "Switch to light mode" : "Switch to dark mode";
  return <button type="button" title={label} aria-label={label}
    className="confluo-press grid size-9 shrink-0 place-items-center rounded-xl text-text-secondary hover:bg-surface-elevated"
    onClick={() => updateSetting("siteTheme", dark ? "light" : "dark")}>
    {dark ? <Sun size={17} /> : <Moon size={17} />}
  </button>;
}
