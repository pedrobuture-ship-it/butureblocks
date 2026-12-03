// Valida todo o conteúdo de Circuitos: cada exercício é sorteado várias vezes, o circuito tem de ler e simular, as
// perguntas têm de ter resposta, e os projetos/consertos têm uma solução que cumpre as exigências.
import { describe, expect, it } from "vitest";
import { CIRC_TRACKS } from "./tracks";
import type { CircuitEx } from "@/learn/types";
import { gradeChecks, instantiate, solveAsks } from "../exercise";
import { parseCir } from "../doc";
import { Session } from "../session";
import { loc } from "@/learn/localize";

const ITEMS = CIRC_TRACKS.flatMap((t) => t.modules.flatMap((m) => m.items));
const EXS = ITEMS.filter((i): i is CircuitEx => i.kind === "circuit");

describe("conteúdo de Circuitos", () => {
  it("há trilhas, módulos e exercícios", () => {
    expect(CIRC_TRACKS.length).toBe(3);
    expect(ITEMS.length).toBeGreaterThan(40);
    expect(EXS.length).toBeGreaterThan(20);
  });
  it("ids únicos", () => {
    const ids = ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  for (const ex of EXS) {
    it(`${ex.id}: o circuito lê, simula e as perguntas têm resposta`, () => {
      for (let seed = 1; seed <= 30; seed++) {
        const inst = instantiate(ex, seed * 7919);
        const { doc, errors } = parseCir(inst.cir);
        expect(errors, `${ex.id} seed ${seed}`).toEqual([]);
        const s = new Session(doc);
        expect(s.problems, `${ex.id} seed ${seed}`).toEqual([]);
        const op = s.op();
        expect(op?.ok, `${ex.id} seed ${seed} não convergiu`).toBe(true);
        if (ex.type === "analyze") {
          const got = solveAsks(ex, inst);
          for (const a of ex.asks ?? []) {
            const v = got[a.id];
            expect(v, `${ex.id}.${a.id} seed ${seed}`).not.toBeNull();
            expect(Number.isFinite(v as number), `${ex.id}.${a.id}`).toBe(true);
          }
        }
      }
    });
    if (ex.type !== "analyze") {
      it(`${ex.id}: a solução cumpre as exigências e o ponto de partida não`, () => {
        expect(ex.solution, `${ex.id} sem solução`).toBeTruthy();
        for (let seed = 1; seed <= 10; seed++) {
          const values = instantiate(ex, seed * 104729).values;
          const raw = typeof ex.solution === "function" ? ex.solution(values) : (ex.solution as string);
          const sol = raw.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
          const res = gradeChecks(ex, values, sol);
          expect(res.map((r) => [r.label, r.ok]), `${ex.id} seed ${seed}`).toEqual(res.map((r) => [r.label, true]));
          if (ex.type === "fix") {
            const start = instantiate(ex, seed * 104729);
            const bad = gradeChecks(ex, start.values, start.cir);
            expect(bad.some((r) => !r.ok), `${ex.id}: o circuito com defeito já passa`).toBe(true);
          }
        }
      });
    }
  }
  it("textos em inglês completos", () => {
    for (const it of ITEMS) {
      const en = loc(it, "en");
      expect(en.title, it.id).toBeTruthy();
      if (it.kind === "circuit") {
        const e = en as CircuitEx;
        expect(e.brief, it.id).toBeTruthy();
        expect(e.asks?.map((a) => a.label).every(Boolean), it.id).not.toBe(false);
      }
    }
  });
});
