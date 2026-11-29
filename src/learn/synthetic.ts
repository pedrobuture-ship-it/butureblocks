// Itens que não existem nas trilhas: o desafio de um módulo (`ch:<módulo>`) e a revisão de um item (`rv:<item>`).
// São quizzes montados na hora com perguntas dos quizzes que já existem.
import { translate, type Lang } from "@/lib/i18n";
import { CHALLENGE_SIZE, REVIEW_SIZE, challengeSources, dayKey, reviewSources, seeded } from "./game";
import { loc, moduleTitle } from "./localize";
import { ALL_TRACKS, getItem } from "./tracks";
import type { Item, Question, Quiz, Track } from "./types";

export const isChallenge = (id: string | null | undefined): boolean => !!id && id.startsWith("ch:");
export const isReview = (id: string | null | undefined): boolean => !!id && id.startsWith("rv:");

export function findModule(moduleId: string): { track: Track; idx: number } | null {
  for (const track of ALL_TRACKS) {
    const idx = track.modules.findIndex((m) => m.id === moduleId);
    if (idx >= 0) return { track, idx };
  }
  return null;
}

const questionsOf = (sources: ReturnType<typeof challengeSources>, lang: Lang): Question[] =>
  sources.flatMap((q) => {
    const it = loc(q, lang);
    return it.kind === "quiz" ? it.questions : [];
  });

/** Quantas perguntas o desafio do módulo teria (menos de 3: não há desafio, só o desbloqueio à força). */
export const challengePool = (track: Track, idx: number, lang: Lang = "pt"): number => questionsOf(challengeSources(track, idx), lang).length;

export function challengeQuiz(moduleId: string, lang: Lang, title: string): Quiz | null {
  const f = findModule(moduleId);
  if (!f) return null;
  const pool = questionsOf(challengeSources(f.track, f.idx), lang);
  if (pool.length < 3) return null;
  const m = f.track.modules[f.idx];
  // as primeiras perguntas do sorteio vêm do próprio módulo quando ele tem quiz
  const own = questionsOf(challengeSources(f.track, f.idx).filter((q) => m?.items.some((i) => i.id === q.id)), lang);
  const rest = pool.filter((q) => !own.includes(q));
  const picked = [...seeded(own, moduleId), ...seeded(rest, moduleId)].slice(0, CHALLENGE_SIZE);
  return { id: `ch:${moduleId}`, kind: "quiz", title: `${title}: ${m ? moduleTitle(f.track, m, lang) : ""}`, xp: 0, questions: picked };
}

export function reviewQuiz(itemId: string, lang: Lang, title: string): Quiz | null {
  const item = getItem(itemId);
  const track = ALL_TRACKS.find((t) => t.modules.some((m) => m.items.some((i) => i.id === itemId)));
  if (!item || !track) return null;
  const pool = questionsOf(reviewSources(track, itemId), lang);
  if (pool.length === 0) return null;
  const picked = seeded(pool, `${itemId}:${dayKey()}`).slice(0, REVIEW_SIZE);
  return { id: `rv:${itemId}`, kind: "quiz", title: `${title}: ${loc(item, lang).title}`, xp: 0, questions: picked };
}

/** Itens revisáveis: os que têm pelo menos uma pergunta de onde tirar. */
export function reviewable(itemId: string, lang: Lang = "pt"): boolean {
  const track = ALL_TRACKS.find((t) => t.modules.some((m) => m.items.some((i) => i.id === itemId)));
  return !!track && questionsOf(reviewSources(track, itemId), lang).length > 0;
}

/** O item a mostrar: das trilhas, o desafio de um módulo ou a revisão de um item. */
export function anyItem(id: string | null | undefined, lang: Lang): Item | undefined {
  if (!id) return undefined;
  if (isChallenge(id)) return challengeQuiz(id.slice(3), lang, translate(lang, "game.challenge")) ?? undefined;
  if (isReview(id)) return reviewQuiz(id.slice(3), lang, translate(lang, "game.review")) ?? undefined;
  return getItem(id);
}
