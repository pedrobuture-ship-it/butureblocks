/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { beforeEach, describe, expect, it } from "vitest";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";
import { ACHIEVEMENTS, newlyUnlocked } from "./achievements";
import {
  addDays,
  advanceStreak,
  bandOf,
  currentStreak,
  dayKey,
  daysBetween,
  dueReviews,
  emptyGame,
  levelOf,
  levelStart,
  migrate,
  missions,
  moduleLock,
  reviewResult,
  scheduleReview,
  seeded,
  starBonus,
  starsFor,
  totalXp,
} from "./game";
import { challengePool, challengeQuiz, reviewQuiz, reviewable } from "./synthetic";
import { ALL_TRACKS, ITEMS, TRACKS } from "./tracks";

const alg = TRACKS[0]!;

describe("tempo", () => {
  it("dias entre datas, inclusive na virada de mês, ano e horário de verão", () => {
    expect(daysBetween("2026-01-31", "2026-02-01")).toBe(1);
    expect(daysBetween("2025-12-31", "2026-01-01")).toBe(1);
    expect(daysBetween("2026-03-07", "2026-03-09")).toBe(2);
    expect(daysBetween("2026-05-05", "2026-05-05")).toBe(0);
    expect(addDays("2026-02-27", 3)).toBe("2026-03-02");
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
    expect(dayKey(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});

describe("níveis e estrelas", () => {
  it("o nível sobe nos limites certos", () => {
    expect(levelOf(0)).toMatchObject({ level: 1, into: 0, need: 50 });
    expect(levelOf(49).level).toBe(1);
    expect(levelOf(50).level).toBe(2);
    expect(levelStart(3)).toBe(162);
    expect(levelOf(162).level).toBe(3);
    expect(levelOf(25).frac).toBeCloseTo(0.5);
    // o fim das trilhas (com estrelas) cai por volta do nível 40
    expect(levelOf(27000).level).toBeGreaterThanOrEqual(38);
    expect(levelOf(27000).level).toBeLessThanOrEqual(42);
    expect(bandOf(1, "pt")).toBe("Iniciante");
    expect(bandOf(10, "en")).toBe("Practitioner");
    expect(bandOf(20, "pt")).toBe("Avançado");
    expect(bandOf(30, "pt")).toBe("Mestre");
  });
  it("estrelas: dica e tentativas contam, mas nunca tiram o ponto de concluir", () => {
    expect(starsFor(1, false)).toBe(3);
    expect(starsFor(3, false)).toBe(2);
    expect(starsFor(1, true)).toBe(2);
    expect(starsFor(4, true)).toBe(1);
    expect(starBonus(40, 1)).toBe(0);
    expect(starBonus(40, 3)).toBe(20);
  });
});

describe("cadeados", () => {
  const g = () => emptyGame();
  it("o primeiro módulo é livre e os outros começam trancados", () => {
    expect(moduleLock(alg, 0, { g: g(), free: false })).toBe("first");
    expect(moduleLock(alg, 1, { g: g(), free: false })).toBe("locked");
  });
  it("80% do módulo anterior abre o próximo", () => {
    const game = g();
    const m0 = alg.modules[0]!;
    const need = Math.ceil(m0.items.length * 0.8);
    game.completed = m0.items.slice(0, need - 1).map((i) => i.id);
    expect(moduleLock(alg, 1, { g: game, free: false })).toBe("locked");
    game.completed = m0.items.slice(0, need).map((i) => i.id);
    expect(moduleLock(alg, 1, { g: game, free: false })).toBe("progress");
  });
  it("desafio vencido abre o módulo e os de trás; à força abre só aquele; modo livre abre tudo", () => {
    const game = g();
    game.challenges = [alg.modules[3]!.id];
    expect(moduleLock(alg, 3, { g: game, free: false })).toBe("challenge");
    expect(moduleLock(alg, 2, { g: game, free: false })).toBe("challenge");
    expect(moduleLock(alg, 4, { g: game, free: false })).toBe("locked");
    const f = g();
    f.forced = [alg.modules[5]!.id];
    expect(moduleLock(alg, 5, { g: f, free: false })).toBe("forced");
    expect(moduleLock(alg, 4, { g: f, free: false })).toBe("locked");
    for (let i = 0; i < alg.modules.length; i++) expect(moduleLock(alg, i, { g: g(), free: true })).toBe("free");
  });
  it("quem já tem item feito num módulo nunca o vê trancado (migração)", () => {
    const game = g();
    game.completed = [alg.modules[4]!.items[0]!.id];
    expect(moduleLock(alg, 4, { g: game, free: false })).toBe("started");
  });
});

describe("sequência", () => {
  const s0 = { count: 0, best: 0, protections: 0, last: null as string | null };
  it("dias seguidos somam e o recorde fica", () => {
    let s = advanceStreak(s0, "2026-03-01");
    s = advanceStreak(s, "2026-03-02");
    s = advanceStreak(s, "2026-03-03");
    expect(s).toMatchObject({ count: 3, best: 3, last: "2026-03-03" });
    expect(advanceStreak(s, "2026-03-03")).toBe(s);
  });
  it("um dia perdido sem proteção zera; com proteção, segue", () => {
    const s = { count: 4, best: 4, protections: 0, last: "2026-03-01" };
    expect(advanceStreak(s, "2026-03-03")).toMatchObject({ count: 1, best: 4 });
    expect(currentStreak(s, "2026-03-03").count).toBe(0);
    const p = { ...s, protections: 1 };
    expect(currentStreak(p, "2026-03-03")).toMatchObject({ count: 4, atRisk: true, protectedDays: 1 });
    expect(advanceStreak(p, "2026-03-03")).toMatchObject({ count: 5, protections: 0 });
    expect(advanceStreak(p, "2026-03-05").count).toBe(1);
  });
  it("a cada 7 dias ganha uma proteção, no máximo 2", () => {
    let s = s0;
    for (let i = 0; i < 7; i++) s = advanceStreak(s, addDays("2026-03-01", i));
    expect(s.protections).toBe(1);
    for (let i = 7; i < 21; i++) s = advanceStreak(s, addDays("2026-03-01", i));
    expect(s.protections).toBe(2);
  });
  it("hoje ainda sem meta: a sequência de ontem está em risco, não perdida", () => {
    expect(currentStreak({ count: 3, best: 3, protections: 0, last: "2026-03-01" }, "2026-03-02")).toMatchObject({ count: 3, atRisk: true });
    expect(currentStreak({ count: 3, best: 3, protections: 0, last: "2026-03-02" }, "2026-03-02")).toMatchObject({ count: 3, atRisk: false });
  });
});

describe("revisão espaçada", () => {
  it("1, 3, 7, 21 e 60 dias; errar volta para amanhã; ao fim o item se forma", () => {
    const g = emptyGame();
    scheduleReview(g, "x", "2026-03-01");
    expect(g.review.x).toEqual({ due: "2026-03-02", step: 0 });
    expect(dueReviews(g, "2026-03-01")).toEqual([]);
    expect(dueReviews(g, "2026-03-02")).toEqual(["x"]);
    reviewResult(g, "x", true, "2026-03-02");
    expect(g.review.x).toEqual({ due: "2026-03-05", step: 1 });
    reviewResult(g, "x", false, "2026-03-05");
    expect(g.review.x).toEqual({ due: "2026-03-06", step: 0 });
    for (let i = 0; i < 5; i++) reviewResult(g, "x", true, "2026-03-06");
    expect(g.review.x).toBeUndefined();
  });
});

describe("missões, migração e sorteio", () => {
  it("as três missões do dia", () => {
    const g = emptyGame();
    const today = "2026-03-01";
    expect(missions(g, today, 20, true).map((m) => m.done)).toEqual([false, false, false]);
    g.daily = { day: today, items: 1, reviews: 1, claimed: false };
    g.history[today] = 25;
    expect(missions(g, today, 20, true).every((m) => m.done)).toBe(true);
    // sem nada para revisar, a segunda missão vira "mais um item"
    g.daily = { day: today, items: 1, reviews: 0, claimed: false };
    expect(missions(g, today, 20, false)[1]?.done).toBe(false);
    g.daily.items = 2;
    expect(missions(g, today, 20, false)[1]?.done).toBe(true);
  });
  it("migra o progresso antigo sem perder nada", () => {
    const g = migrate({ completed: ["a-media", "a-l-programa"] });
    expect(g.v).toBe(2);
    expect(g.completed).toEqual(["a-media", "a-l-programa"]);
    expect(g.stars["a-media"]).toBe(1);
    expect(migrate(null).completed).toEqual([]);
    expect(migrate({ v: 2, completed: ["a-media"], bonus: 7, streak: { count: 2 } }).streak).toMatchObject({ count: 2, best: 0, protections: 0 });
  });
  it("o sorteio é estável", () => {
    const a = seeded([1, 2, 3, 4, 5, 6], "m1");
    expect(seeded([1, 2, 3, 4, 5, 6], "m1")).toEqual(a);
    expect([...a].sort()).toEqual([1, 2, 3, 4, 5, 6]);
    expect(seeded([1, 2, 3, 4, 5, 6], "m2")).not.toEqual(a);
  });
});

describe("desafio e revisão", () => {
  it("todo módulo tem de onde tirar perguntas (ou o desafio some e sobra o desbloqueio forçado)", () => {
    let withChallenge = 0;
    let total = 0;
    for (const t of ALL_TRACKS)
      for (let i = 0; i < t.modules.length; i++) {
        total++;
        if (challengePool(t, i) >= 3) withChallenge++;
      }
    expect(withChallenge / total).toBeGreaterThan(0.9);
  });
  it("o desafio tem 5 perguntas do módulo e sai igual sempre; em inglês também", () => {
    const m = alg.modules[2]!;
    const q = challengeQuiz(m.id, "pt", "Desafio")!;
    expect(q.questions.length).toBe(5);
    expect(q.id).toBe(`ch:${m.id}`);
    expect(challengeQuiz(m.id, "pt", "Desafio")!.questions).toEqual(q.questions);
    const e = challengeQuiz(m.id, "en", "Challenge")!;
    expect(e.questions.length).toBe(5);
    expect(e.questions[0]?.q).not.toBe(q.questions[0]?.q);
  });
  it("a revisão de um quiz usa as perguntas dele", () => {
    const quiz = ITEMS.find((i) => i.kind === "quiz")!;
    expect(reviewable(quiz.id)).toBe(true);
    const r = reviewQuiz(quiz.id, "pt", "Revisar")!;
    expect(r.questions.length).toBeLessThanOrEqual(3);
    expect(r.id).toBe(`rv:${quiz.id}`);
  });
});

describe("conquistas", () => {
  it("o catálogo tem ids únicos e as condições disparam", () => {
    const ids = ACHIEVEMENTS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(30);
    const g = emptyGame();
    expect(newlyUnlocked(g)).toEqual([]);
    g.completed = ["a-media"];
    expect(newlyUnlocked(g).map((a) => a.id)).toContain("first");
    g.streak.best = 7;
    expect(newlyUnlocked(g).map((a) => a.id)).toEqual(expect.arrayContaining(["streak3", "streak7"]));
    g.achievements.first = "x";
    expect(newlyUnlocked(g).map((a) => a.id)).not.toContain("first");
  });
});

describe("progresso (store)", () => {
  beforeEach(() => {
    localStorage.clear();
    useProgress.getState().reset();
    useSettings.getState().set({ dailyGoal: 20 });
  });
  it("concluir dá XP, estrelas, bônus do dia, revisão marcada e conta uma vez só", () => {
    const item = ITEMS.find((i) => i.kind === "program")!;
    useProgress.getState().noteTry(item.id);
    const gain = useProgress.getState().complete(item.id);
    expect(gain.stars).toBe(3);
    // XP do item + 5 de primeira do dia + 25% por estrela extra (2) + conquistas
    expect(gain.xpGained).toBeGreaterThanOrEqual(item.xp + 5 + starBonus(item.xp, 3));
    expect(useProgress.getState().game.review[item.id]).toBeTruthy();
    expect(useProgress.getState().game.stars[item.id]).toBe(3);
    const again = useProgress.getState().complete(item.id);
    expect(again.xpGained).toBe(0);
    expect(useProgress.getState().xp()).toBe(totalXp(useProgress.getState().game, ITEMS));
  });
  it("com dica e várias tentativas dá menos estrelas, e refazer melhor só paga a diferença", () => {
    const item = ITEMS.find((i) => i.kind === "program")!;
    const p = useProgress.getState();
    p.noteTry(item.id);
    p.noteTry(item.id);
    p.noteHint(item.id);
    expect(p.complete(item.id).stars).toBe(1);
    useProgress.setState({ attempts: {} });
    p.noteTry(item.id);
    const better = p.complete(item.id);
    expect(better.stars).toBe(3);
    expect(better.xpGained).toBeGreaterThan(0);
    expect(better.xpGained).toBeLessThanOrEqual(starBonus(item.xp, 3) + 30);
  });
  it("bater a meta do dia abre a sequência; subir de nível e conquistas aparecem no ganho", () => {
    useSettings.getState().set({ dailyGoal: 10 });
    const item = ITEMS.find((i) => i.kind === "quiz")!;
    const gain = useProgress.getState().complete(item.id);
    expect(gain.goalHit).toBe(true);
    expect(useProgress.getState().game.streak.count).toBe(1);
    expect(gain.achievements.some((a) => a.id === "first")).toBe(true);
  });
  it("desafio vencido registra uma vez; forçar e voltar a bloquear", () => {
    const m = alg.modules[3]!.id;
    const p = useProgress.getState();
    expect(p.passChallenge(m).xpGained).toBeGreaterThanOrEqual(30);
    expect(p.passChallenge(m).xpGained).toBe(0);
    p.force(alg.modules[4]!.id, true);
    expect(useProgress.getState().game.forced).toContain(alg.modules[4]!.id);
    useProgress.getState().force(alg.modules[4]!.id, false);
    expect(useProgress.getState().game.forced).not.toContain(alg.modules[4]!.id);
  });
  it("revisão: acertar adianta, errar volta para amanhã", () => {
    const item = ITEMS.find((i) => i.kind === "quiz")!;
    useProgress.getState().complete(item.id);
    const day0 = useProgress.getState().game.review[item.id]!;
    const ok = useProgress.getState().reviewDone(item.id, true);
    expect(ok.xpGained).toBeGreaterThanOrEqual(5);
    expect(useProgress.getState().game.review[item.id]!.step).toBe(day0.step + 1);
    useProgress.getState().reviewDone(item.id, false);
    expect(useProgress.getState().game.review[item.id]!.step).toBe(0);
  });
  it("exporta e importa, e recusa texto estranho", () => {
    const item = ITEMS[0]!;
    useProgress.getState().complete(item.id);
    const text = useProgress.getState().exportJson();
    useProgress.getState().reset();
    expect(useProgress.getState().completed).toEqual([]);
    expect(useProgress.getState().importJson(text)).toBe(true);
    expect(useProgress.getState().completed).toEqual([item.id]);
    expect(useProgress.getState().importJson("não é json")).toBe(false);
    expect(useProgress.getState().importJson(JSON.stringify({ completed: ["x"] }))).toBe(false);
  });
});
