export type Story = {
  id: string;
  name: string;
  line: string;
  photo?: string;
};

const KEY = "nsh.stories";

export function loadStories(): Story[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Story[]) : [];
  } catch {
    return [];
  }
}

export function saveStories(list: Story[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function newStoryId() {
  return `s${Date.now().toString(36)}`;
}
