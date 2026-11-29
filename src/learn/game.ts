// Regras da gamificação das trilhas. Tudo aqui é função pura (sem tela, sem armazenamento): fica fácil de testar.
// Baseado em: domínio antes de avançar (Bloom), autonomia (Ryan e Deci), recuperação espaçada (Roediger e Karpicke)
// e metas pequenas (Locke e Latham). Nada bloqueia a pessoa de verdade: todo cadeado abre à vontade.
import type { Item, Module, Track } from "./types";

/* ───────────── tempo ───────────── */

export const dayKey = (d: Date = new Date()): string => {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

/** Dias inteiros entre duas chaves `AAAA-MM-DD` (calculado em UTC para não sofrer com horário de verão). */
export const daysBetween = (a: string, b: string): number => {
  const u = (k: string) => {
    const [y, m, d] = k.split("-").map(Number);
    return Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1);
  };
  return Math.round((u(b) - u(a)) / 86400000);
};

export const addDays = (k: string, n: number): string => {
  const [y, m, d] = k.split("-").map(Number);
  return dayKey(new Date(y ?? 1970, (m ?? 1) - 1, (d ?? 1) + n));
};

/* ───────────── estado salvo ───────────── */

export interface Streak {
  count: number;
  best: number;
  /** proteções guardadas: cada uma cobre um dia sem estudar */
  protections: number;
  /** último dia em que a meta foi batida */
  last: string | null;
}

export interface Daily {
  day: string;
  items: number;
  reviews: number;
  /** bônus das três missões já recebido hoje */
  claimed: boolean;
}

export interface ReviewEntry {
  due: string;
  step: number;
}

export interface Stats {
  reviewsDone: number;
  reviewsPassed: number;
  goalDays: number;
  noHint: number;
  firstTry: number;
  nightOwl: boolean;
}

export interface Game {
  v: 2;
  completed: string[];
  stars: Record<string, number>;
  bonus: number;
  doneDay: Record<string, string>;
  review: Record<string, ReviewEntry>;
  history: Record<string, number>;
  streak: Streak;
  daily: Daily;
  achievements: Record<string, string>;
  /** módulos abertos à força */
  forced: string[];
  /** módulos cujo desafio foi vencido */
  challenges: string[];
  goalChosen: boolean;
  stats: Stats;
}

export const emptyGame = (): Game => ({
  v: 2,
  completed: [],
  stars: {},
  bonus: 0,
  doneDay: {},
  review: {},
  history: {},
  streak: { count: 0, best: 0, protections: 0, last: null },
  daily: { day: "", items: 0, reviews: 0, claimed: false },
  achievements: {},
  forced: [],
  challenges: [],
  goalChosen: false,
  stats: { reviewsDone: 0, reviewsPassed: 0, goalDays: 0, noHint: 0, firstTry: 0, nightOwl: false },
});

/** Lê o que veio do disco (v1 só tinha `completed`) e completa o que faltar. */
export function migrate(raw: unknown): Game {
  const g = emptyGame();
  if (!raw || typeof raw !== "object") return g;
  const r = raw as Partial<Game> & { completed?: unknown };
  if (Array.isArray(r.completed)) g.completed = r.completed.filter((x): x is string => typeof x === "string");
  if (r.v === 2) {
    const obj = <T,>(x: T | undefined, d: T): T => (x && typeof x === "object" ? x : d);
    g.stars = obj(r.stars, g.stars);
    g.bonus = typeof r.bonus === "number" ? r.bonus : 0;
    g.doneDay = obj(r.doneDay, g.doneDay);
    g.review = obj(r.review, g.review);
    g.history = obj(r.history, g.history);
    g.streak = { ...g.streak, ...obj(r.streak, g.streak) };
    g.daily = { ...g.daily, ...obj(r.daily, g.daily) };
    g.achievements = obj(r.achievements, g.achievements);
    g.forced = Array.isArray(r.forced) ? r.forced : [];
    g.challenges = Array.isArray(r.challenges) ? r.challenges : [];
    g.goalChosen = !!r.goalChosen;
    g.stats = { ...g.stats, ...obj(r.stats, g.stats) };
  } else {
    // quem já tinha progresso antes: um item concluído vale uma estrela e as revisões começam amanhã
    const today = dayKey();
    for (const id of g.completed) {
      g.stars[id] = 1;
      g.doneDay[id] = today;
    }
  }
  return g;
}

/* ───────────── XP e níveis ───────────── */

export const itemsOf = (t: Track): Item[] => t.modules.flatMap((m) => m.items);

export function totalXp(g: Game, items: Item[]): number {
  const done = new Set(g.completed);
  return items.filter((i) => done.has(i.id)).reduce((s, i) => s + i.xp, 0) + g.bonus;
}

/** XP acumulado em que o nível L começa (nível 1 em 0, nível 2 em 50, nível 3 em 162…). As trilhas valem cerca de 18 mil XP, com as estrelas uns 27 mil: dá nível 40. */
export const levelStart = (level: number): number => Math.round(50 * (level - 1) ** 1.7);

export function levelOf(xp: number): { level: number; into: number; need: number; frac: number } {
  let level = 1;
  while (xp >= levelStart(level + 1)) level++;
  const into = xp - levelStart(level);
  const need = levelStart(level + 1) - levelStart(level);
  return { level, into, need, frac: need ? into / need : 0 };
}

/** Nome da faixa de níveis (os nomes antigos do app viram faixas). */
export function bandOf(level: number, lang: "pt" | "en"): string {
  const names: [number, string, string][] = [
    [1, "Iniciante", "Beginner"],
    [3, "Aprendiz", "Apprentice"],
    [8, "Praticante", "Practitioner"],
    [16, "Avançado", "Advanced"],
    [28, "Mestre", "Master"],
  ];
  let out = names[0] as [number, string, string];
  for (const n of names) if (level >= n[0]) out = n;
  return lang === "en" ? out[2] : out[1];
}

/** Estrelas de uma conclusão: 1 por concluir, +1 sem dica, +1 de primeira. */
export const starsFor = (tries: number, hint: boolean): number => 1 + (hint ? 0 : 1) + (tries <= 1 ? 1 : 0);

/** XP extra pelas estrelas acima da primeira: 25% do valor do item por estrela. */
export const starBonus = (itemXp: number, stars: number): number => Math.round(itemXp * 0.25) * Math.max(0, stars - 1);

/* ───────────── cadeados ───────────── */

export interface Ctx {
  g: Game;
  /** "Modo livre": tudo aberto */
  free: boolean;
}

export const moduleFrac = (m: Module, g: Game): number => {
  if (m.items.length === 0) return 1;
  const done = new Set(g.completed);
  return m.items.filter((i) => done.has(i.id)).length / m.items.length;
};

export const UNLOCK_AT = 0.8;

export type LockReason = "open" | "first" | "progress" | "challenge" | "forced" | "free" | "started" | "locked";

/** Por que o módulo `idx` da trilha está aberto (ou "locked"). */
export function moduleLock(t: Track, idx: number, c: Ctx): LockReason {
  const m = t.modules[idx];
  if (!m) return "locked";
  if (c.free) return "free";
  if (idx === 0) return "first";
  if (c.g.forced.includes(m.id)) return "forced";
  // vencer o desafio de um módulo (ou de um adiante) abre este e os de trás
  for (let j = idx; j < t.modules.length; j++) {
    const mj = t.modules[j];
    if (mj && c.g.challenges.includes(mj.id)) return "challenge";
  }
  if (m.items.some((i) => c.g.completed.includes(i.id))) return "started";
  const prev = t.modules[idx - 1];
  if (prev && moduleFrac(prev, c.g) >= UNLOCK_AT) return "progress";
  return "locked";
}

export const isLocked = (t: Track, idx: number, c: Ctx): boolean => moduleLock(t, idx, c) === "locked";

/** Estrelas ganhas e possíveis no módulo (3 por item). */
export function moduleStars(m: Module, g: Game): { got: number; max: number } {
  return { got: m.items.reduce((s, i) => s + (g.stars[i.id] ?? 0), 0), max: m.items.length * 3 };
}

/* ───────────── sequência e meta do dia ───────────── */

export const GOALS = [10, 20, 40] as const;

/** Sequência que vale hoje: se passou dias demais sem proteção, zera (o recorde fica). */
export function currentStreak(s: Streak, today: string): { count: number; atRisk: boolean; protectedDays: number } {
  if (!s.last) return { count: 0, atRisk: false, protectedDays: 0 };
  const gap = daysBetween(s.last, today);
  if (gap <= 0) return { count: s.count, atRisk: false, protectedDays: 0 };
  const missed = gap - 1;
  if (missed === 0) return { count: s.count, atRisk: true, protectedDays: 0 };
  if (missed <= s.protections) return { count: s.count, atRisk: true, protectedDays: missed };
  return { count: 0, atRisk: false, protectedDays: 0 };
}

/** Bateu a meta hoje: avança a sequência, gastando proteções nos dias perdidos. */
export function advanceStreak(s: Streak, today: string): Streak {
  if (s.last === today) return s;
  let count = 1;
  let protections = s.protections;
  if (s.last) {
    const gap = daysBetween(s.last, today);
    const missed = gap - 1;
    if (missed <= 0) count = s.count + 1;
    else if (missed <= protections) {
      protections -= missed;
      count = s.count + 1;
    }
  }
  // a cada 7 dias seguidos, uma proteção nova (no máximo 2)
  if (count % 7 === 0) protections = Math.min(2, protections + 1);
  return { count, best: Math.max(s.best, count), protections, last: today };
}

/* ───────────── revisão espaçada ───────────── */

export const REVIEW_STEPS = [1, 3, 7, 21, 60] as const;

export function scheduleReview(g: Game, id: string, today: string): void {
  if (!g.review[id]) g.review[id] = { due: addDays(today, REVIEW_STEPS[0]), step: 0 };
}

/** Resultado de uma revisão: acertou, o intervalo cresce (ao fim, o item se "forma"); errou, volta para amanhã. */
export function reviewResult(g: Game, id: string, passed: boolean, today: string): void {
  const e = g.review[id];
  if (!e) return;
  if (!passed) {
    g.review[id] = { due: addDays(today, 1), step: 0 };
    return;
  }
  const next = e.step + 1;
  if (next >= REVIEW_STEPS.length) g.review = Object.fromEntries(Object.entries(g.review).filter(([k]) => k !== id));
  else g.review[id] = { due: addDays(today, REVIEW_STEPS[next] ?? 60), step: next };
}

export const dueReviews = (g: Game, today: string): string[] =>
  Object.entries(g.review)
    .filter(([, e]) => e.due <= today)
    .sort((a, b) => a[1].due.localeCompare(b[1].due))
    .map(([id]) => id);

/* ───────────── missões do dia ───────────── */

export interface Mission {
  id: "item" | "review" | "goal";
  done: boolean;
}

export function missions(g: Game, today: string, goal: number, hasReviews: boolean): Mission[] {
  const d = g.daily.day === today ? g.daily : { items: 0, reviews: 0 };
  return [
    { id: "item", done: d.items >= 1 },
    // sem nada para revisar, a missão vira "outro exercício"
    { id: "review", done: hasReviews || d.reviews > 0 ? d.reviews >= 1 : d.items >= 2 },
    { id: "goal", done: (g.history[today] ?? 0) >= goal },
  ];
}

/* ───────────── desafio do módulo e revisão: perguntas ───────────── */

/** Embaralha de forma estável a partir de um texto (o mesmo desafio sai igual sempre). */
export function seeded<T>(list: T[], seed: string): T[] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) % 100000) / 100000;
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

export const CHALLENGE_SIZE = 5;
export const CHALLENGE_PASS = 0.8;
export const REVIEW_SIZE = 3;

/** Quizzes de onde saem as perguntas do desafio do módulo `idx`: o próprio módulo primeiro, depois os de trás. */
export function challengeSources(t: Track, idx: number): Item[] {
  const own = t.modules[idx]?.items.filter((i) => i.kind === "quiz") ?? [];
  const before = t.modules.slice(0, idx).flatMap((m) => m.items.filter((i) => i.kind === "quiz")).reverse();
  const after = t.modules.slice(idx + 1).flatMap((m) => m.items.filter((i) => i.kind === "quiz"));
  return [...own, ...before, ...after];
}

/** De onde saem as perguntas da revisão de um item: ele mesmo (se for quiz), o quiz do módulo ou o mais perto da trilha. */
export function reviewSources(t: Track, itemId: string): Item[] {
  const mi = t.modules.findIndex((m) => m.items.some((i) => i.id === itemId));
  if (mi < 0) return [];
  const self = t.modules[mi]?.items.find((i) => i.id === itemId);
  if (self?.kind === "quiz") return [self];
  return challengeSources(t, mi).slice(0, 2);
}

export const hasChallenge = (t: Track, idx: number, count: (q: Item) => number): boolean =>
  challengeSources(t, idx).reduce((s, q) => s + count(q), 0) >= 3;

export const passedChallenge = (right: number, total: number): boolean => total > 0 && right / total >= CHALLENGE_PASS;
