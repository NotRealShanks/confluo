// Keep only preferences and counts on this device, never code or keystrokes.
export interface Preferences {
  starred?: boolean;
  pinned?: boolean;
  color?: number;
  opened?: number;
}
type History = {
  projects: Record<string, Preferences>;
  days: Record<string, number>;
  view?: "grid" | "list";
};

export function historyFor(id: string): History {
  try {
    const data = JSON.parse(localStorage.getItem("confluo:dashboard:" + id) || "null");
    if (data?.projects && data?.days) return data;
  } catch { /* Storage may be disabled. */ }
  return { projects: {}, days: {} };
}

export function saveHistory(id: string, data: History) {
  try {
    localStorage.setItem("confluo:dashboard:" + id, JSON.stringify(data));
  } catch { /* Personalization is optional. */ }
}

export function dayKey(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join("-");
}

export function recordOpen(user: string, id: string) {
  const data = historyFor(user);
  data.projects[id] = { ...data.projects[id], opened: Date.now() };
  saveHistory(user, data);
}

export function recordTyping(user: string) {
  const data = historyFor(user);
  const today = dayKey(new Date());
  data.days[today] = (data.days[today] || 0) + 1;
  data.days = Object.fromEntries(Object.entries(data.days).slice(-84));
  saveHistory(user, data);
}
