import { create } from "zustand";
import { newlyUnlocked, type Ach } from "@/learn/achievements";
import {
  advanceStreak,
  dayKey,
  emptyGame,
  levelOf,
  migrate,
  missions,
  reviewResult,
  scheduleReview,
  starBonus,
  starsFor,
  totalXp,
  type Game,
} from "@/learn/game";
import { getItem, ITEMS } from "@/learn/tracks";
import { useSettings } from "./settings";

const KEY = "buture.progress.v2";
const OLD_KEY = "buture.progress.v1";

function load(): Game {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY);
    if (raw) return migrate(JSON.parse(raw));
  } catch {
    /* ignore */
  }
  return emptyGame();
}

function save(g: Game): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(g));
  } catch {
    /* ignore */
  }
}

/** O que mudou numa ação: a tela mostra avisos a partir disto. */
export interface Gain {
  xpGained: number;
  stars: number;
  levelUp: number | null;
  achievements: Ach[];
  streak: number | null;
  goalHit: boolean;
  missionsDone: boolean;
}

const NONE: Gain = { xpGained: 0, stars: 0, levelUp: null, achievements: [], streak: null, goalHit: false, missionsDone: false };

interface ProgressStore {
  game: Game;
  /** espelho de `game.completed` (muito usado) */
  completed: string[];
  /** tentativas e dica por item, só nesta sessão (valem para as estrelas) */
  attempts: Record<string, { tries: number; hint: boolean }>;
  xp: () => number;
  complete: (id: string) => Gain;
  noteTry: (id: string) => void;
  noteHint: (id: string) => void;
  reviewDone: (itemId: string, passed: boolean) => Gain;
  passChallenge: (moduleId: string) => Gain;
  force: (moduleId: string, on: boolean) => void;
  chooseGoal: (goal: number) => void;
  exportJson: () => string;
  importJson: (text: string) => boolean;
  reset: () => void;
}

/** Aplica o que depende de ter ganhado XP: meta do dia, sequência, missões e conquistas. Devolve o resumo. */
function settle(g: Game, today: string, goal: number, gain: Gain): void {
  for (let guard = 0; guard < 6; guard++) {
    let changed = false;
    if ((g.history[today] ?? 0) >= goal && g.streak.last !== today) {
      g.streak = advanceStreak(g.streak, today);
      g.stats.goalDays++;
      gain.goalHit = true;
      gain.streak = g.streak.count;
      changed = true;
    }
    const ms = missions(g, today, goal, Object.keys(g.review).length > 0);
    if (g.daily.day === today && !g.daily.claimed && ms.every((m) => m.done)) {
      g.daily.claimed = true;
      g.bonus += 15;
      g.history[today] = (g.history[today] ?? 0) + 15;
      gain.xpGained += 15;
      gain.missionsDone = true;
      changed = true;
    }
    for (const a of newlyUnlocked(g)) {
      g.achievements[a.id] = today;
      g.bonus += 10;
      g.history[today] = (g.history[today] ?? 0) + 10;
      gain.xpGained += 10;
      gain.achievements.push(a);
      changed = true;
    }
    if (!changed) break;
  }
}

function rollDaily(g: Game, today: string): void {
  if (g.daily.day !== today) g.daily = { day: today, items: 0, reviews: 0, claimed: false };
}

export const useProgress = create<ProgressStore>((set, get) => {
  const initial = load();
  /** Roda uma mudança sobre uma cópia do estado, salva e devolve o ganho (com subida de nível). */
  const apply = (fn: (g: Game, today: string, gain: Gain) => void): Gain => {
    const before = get().game;
    const g: Game = structuredClone(before);
    const today = dayKey();
    const gain: Gain = { ...NONE, achievements: [] };
    rollDaily(g, today);
    const lvl0 = levelOf(totalXp(before, ITEMS)).level;
    fn(g, today, gain);
    settle(g, today, useSettings.getState().dailyGoal, gain);
    const lvl1 = levelOf(totalXp(g, ITEMS)).level;
    if (lvl1 > lvl0) gain.levelUp = lvl1;
    set({ game: g, completed: g.completed });
    save(g);
    return gain;
  };

  return {
    game: initial,
    completed: initial.completed,
    attempts: {},
    xp: () => totalXp(get().game, ITEMS),

    noteTry: (id) => set((s) => ({ attempts: { ...s.attempts, [id]: { tries: (s.attempts[id]?.tries ?? 0) + 1, hint: s.attempts[id]?.hint ?? false } } })),
    noteHint: (id) => set((s) => ({ attempts: { ...s.attempts, [id]: { tries: s.attempts[id]?.tries ?? 0, hint: true } } })),

    complete: (id) => {
      const item = getItem(id);
      if (!item) return { ...NONE, achievements: [] };
      const at = get().attempts[id] ?? { tries: 0, hint: false };
      // aulas não têm o que errar: três estrelas ao ler; o resto depende de tentativas e dica
      const stars = item.kind === "lesson" ? 3 : starsFor(Math.max(at.tries, 1), at.hint);
      return apply((g, today, gain) => {
        const had = g.completed.includes(id);
        const prev = g.stars[id] ?? 0;
        if (had && stars <= prev) return;
        let xp = 0;
        if (!had) {
          g.completed.push(id);
          g.doneDay[id] = today;
          xp += item.xp;
          g.daily.items++;
          if (item.kind !== "lesson") {
            if (!at.hint) g.stats.noHint++;
            if (at.tries <= 1 && !at.hint) g.stats.firstTry++;
          }
          scheduleReview(g, id, today);
          if (new Date().getHours() < 5) g.stats.nightOwl = true;
          // primeira atividade do dia: um empurrãozinho
          if ((g.history[today] ?? 0) === 0) {
            g.bonus += 5;
            xp += 5;
          }
        }
        const extra = starBonus(item.xp, stars) - starBonus(item.xp, prev);
        if (extra > 0) {
          g.bonus += extra;
          xp += extra;
        }
        g.stars[id] = Math.max(prev, stars);
        g.history[today] = (g.history[today] ?? 0) + xp;
        gain.xpGained += xp;
        gain.stars = g.stars[id] ?? stars;
      });
    },

    reviewDone: (itemId, passed) =>
      apply((g, today, gain) => {
        reviewResult(g, itemId, passed, today);
        g.stats.reviewsDone++;
        g.daily.reviews++;
        if (passed) {
          g.stats.reviewsPassed++;
          g.bonus += 5;
          g.history[today] = (g.history[today] ?? 0) + 5;
          gain.xpGained += 5;
        }
      }),

    passChallenge: (moduleId) =>
      apply((g, today, gain) => {
        if (g.challenges.includes(moduleId)) return;
        g.challenges.push(moduleId);
        g.bonus += 30;
        g.history[today] = (g.history[today] ?? 0) + 30;
        gain.xpGained += 30;
      }),

    force: (moduleId, on) => {
      const g = structuredClone(get().game);
      g.forced = on ? [...new Set([...g.forced, moduleId])] : g.forced.filter((m) => m !== moduleId);
      set({ game: g });
      save(g);
      if (on) apply(() => undefined); // conquista "Explorador"
    },

    chooseGoal: (goal) => {
      useSettings.getState().set({ dailyGoal: goal });
      const g = structuredClone(get().game);
      g.goalChosen = true;
      set({ game: g });
      save(g);
    },

    exportJson: () => JSON.stringify({ app: "butureblocks", ...get().game, dailyGoal: useSettings.getState().dailyGoal }),
    importJson: (text) => {
      try {
        const obj = JSON.parse(text) as { app?: string; dailyGoal?: number; v?: number; completed?: unknown };
        if ((obj.app !== "butureblocks" && obj.app !== "c-buture") || !Array.isArray(obj.completed)) return false;
        const g = migrate(obj);
        if (typeof obj.dailyGoal === "number") useSettings.getState().set({ dailyGoal: obj.dailyGoal });
        set({ game: g, completed: g.completed });
        save(g);
        return true;
      } catch {
        return false;
      }
    },

    reset: () => {
      const g = emptyGame();
      set({ game: g, completed: [], attempts: {} });
      try {
        localStorage.removeItem(KEY);
        localStorage.removeItem(OLD_KEY);
      } catch {
        /* ignore */
      }
    },
  };
});
