import { describe, expect, it } from "vitest";
import { cardStyle } from "./Tour";
import { STEPS, textOf } from "./steps";
import { SAMPLES } from "./tour";

const ACTIONS = ["sample", "problems", "fix-run", "terminal", "breakpoint", "debug", "navigator", "trails", "panels", "menus", "restore"];

describe("passos do tour", () => {
  it("ids únicos, textos nos dois idiomas e nos dois modos, ações conhecidas", () => {
    const ids = STEPS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(STEPS.length).toBeGreaterThanOrEqual(10);
    for (const s of STEPS) {
      for (const lang of ["pt", "en"] as const) {
        expect(s.title[lang].length, s.id).toBeGreaterThan(3);
        for (const mode of ["c", "asm"] as const) expect(textOf(s, mode, lang).length, `${s.id}/${mode}/${lang}`).toBeGreaterThan(30);
      }
      if (s.action) expect(ACTIONS).toContain(s.action);
      if (s.place !== "center") expect(s.target, s.id).toBeTruthy();
    }
    expect(STEPS[0]?.place).toBe("center");
    expect(STEPS[STEPS.length - 1]?.action).toBe("restore");
  });
  it("o exemplo tem um erro de propósito e a versão corrigida só difere nele", () => {
    for (const m of ["c", "asm"] as const) {
      const s = SAMPLES[m];
      expect(s.broken).not.toBe(s.fixed);
      expect(s.broken.split("\n").length).toBe(s.fixed.split("\n").length);
      expect(s.bpLine).toBeLessThanOrEqual(s.fixed.split("\n").length);
    }
    expect(SAMPLES.c.broken).toContain('total)\n');
    expect(SAMPLES.asm.broken).toContain("mvo");
  });
});

describe("posição do cartão", () => {
  const r = (l: number, t: number, w: number, h: number) => ({ left: l, top: t, right: l + w, bottom: t + h, width: w, height: h }) as DOMRect;
  it("centraliza sem alvo e fica dentro da tela", () => {
    expect(cardStyle(null, "bottom", 1200, 800)).toMatchObject({ left: "50%", top: "50%" });
    const s = cardStyle(r(1100, 10, 80, 30), "bottom", 1200, 800);
    expect(Number(s.left)).toBeLessThanOrEqual(1200 - 360 - 12);
    expect(Number(s.top)).toBeGreaterThan(40);
  });
  it("sem espaço na posição pedida, cai para dentro do alvo", () => {
    const s = cardStyle(r(300, 100, 880, 600), "right", 1200, 800);
    expect(Number(s.left)).toBeLessThan(1200 - 360);
    expect(Number(s.left)).toBeGreaterThan(300);
    const below = cardStyle(r(0, 700, 1200, 90), "bottom", 1200, 800);
    expect(below.top).toBeDefined();
  });
  it("em cima: ancora pela base", () => {
    const s = cardStyle(r(300, 500, 600, 280), "top", 1200, 800);
    expect(s.bottom).toBeDefined();
    expect(s.top).toBeUndefined();
  });
});
