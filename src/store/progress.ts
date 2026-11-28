import { create } from "zustand";
import { MISSIONS } from "@/missions/missions";

const KEY = "buture.progress.v1";

interface Saved {
  completed: string[];
}

function load(): Saved {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Saved;
  } catch {
    /* ignore */
  }
  return { completed: [] };
}

interface ProgressStore {
  completed: string[];
  xp: () => number;
  complete: (id: string) => { xpGained: number };
  reset: () => void;
}

const xpOf = (completed: string[]) =>
  MISSIONS.filter((m) => completed.includes(m.id)).reduce((s, m) => s + m.xp, 0);

export const useProgress = create<ProgressStore>((set, get) => ({
  completed: load().completed,
  xp: () => xpOf(get().completed),
  complete: (id) => {
    const before = xpOf(get().completed);
    if (get().completed.includes(id)) return { xpGained: 0 };
    const completed = [...get().completed, id];
    set({ completed });
    try {
      localStorage.setItem(KEY, JSON.stringify({ completed }));
    } catch {
      /* ignore */
    }
    const after = xpOf(completed);
    return { xpGained: after - before };
  },
  reset: () => {
    set({ completed: [] });
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
}));
