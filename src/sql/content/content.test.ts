// @vitest-environment node
// Valida o conteúdo do modo SQL: cada exercício aceita a solução de referência, recusa o código inicial e tem texto nos dois idiomas.
import { beforeAll, describe, expect, it } from "vitest";
import type { NormEx, SqlEx, TxEx } from "@/learn/types";
import { parseStep, run } from "../tx/model";
import { answerOf, isRight } from "../er/NormView";
import { loc } from "@/learn/localize";
import { gradeSql } from "../grade";
import { localBackend } from "../local";
import type { SqlCore } from "../core";
import { splitSql } from "../split";
import { SQL_TRACKS } from "./tracks";

const ITEMS = SQL_TRACKS.flatMap((t) => t.modules.flatMap((m) => m.items));
const EXS = ITEMS.filter((i): i is SqlEx => i.kind === "sql");
const TXS = ITEMS.filter((i): i is TxEx => i.kind === "tx");
const NORMS = ITEMS.filter((i): i is NormEx => i.kind === "norm");
let be: SqlCore;
beforeAll(async () => {
  be = await localBackend();
}, 60000);

describe("conteúdo de SQL", () => {
  it("há trilhas, módulos e itens", () => {
    expect(SQL_TRACKS.length).toBeGreaterThanOrEqual(1);
    expect(ITEMS.length).toBeGreaterThan(30);
  });
  it("ids únicos", () => {
    const ids = ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("todos os itens têm tradução em inglês", () => {
    for (const i of ITEMS) {
      const en = loc(i, "en");
      expect(en.title, i.id).toBeTruthy();
      if (i.kind === "sql") {
        const e = en as SqlEx;
        expect(e.brief, i.id).not.toBe("");
        expect(/[ãõçáéíóúâêô]/i.test((e.hint + e.brief).replace(/`[^`]*`/g, "").replace(/'[^']*'/g, "")), `${i.id}: acentos no inglês`).toBe(false);
      }
    }
  });
  for (const t of TXS) {
    it(`${t.id}: o cenário roda e as respostas conferem com o modelo`, () => {
      const r = run(t.steps.map(parseStep), t.iso, t.init);
      t.qs.forEach((q, i) => {
        expect(q.answer).toBeLessThan(q.options.length);
        if (q.of) expect(q.of(r), `${t.id} pergunta ${i + 1}`).toBe(q.answer);
      });
    });
  }
  for (const n of NORMS) {
    it(`${n.id}: as respostas calculadas são aceitas`, () => {
      for (const a of n.asks) {
        const w = answerOf(n, a);
        expect(isRight(n, a, Array.isArray(w) ? w.join("; ") : w), `${n.id}.${a.id}`).toBe(true);
      }
    });
  }
  for (const ex of EXS) {
    it(`${ex.id}: a solução passa e o código inicial não`, async () => {
      const ok = await gradeSql(be, ex, ex.solution, "pt");
      expect(ok, ex.id).toEqual({ ok: true, msgs: [] });
      const bad = await gradeSql(be, ex, ex.starter, "pt");
      expect(bad.ok, `${ex.id}: o código inicial não deveria passar`).toBe(false);
      expect(splitSql(ex.solution).length).toBeGreaterThan(0);
    }, 60000);
  }
});
