import { describe, expect, it } from "vitest";
import en from "./en.json";
import { loc, moduleTitle, trackBlurb, trackTitle, translateComments } from "./localize";
import { ALL_TRACKS, ITEMS } from "./tracks";
import { commentsOf, PY_EN, pyCommentStart } from "./py/h";

const fences = (s: string) => (s.match(/```/g) ?? []).length;
const COMMENT = /(?:^|\s)(?:\/\/|#)\s?(.*)$/;
const SKIP = /^\s*#\s*(include|define|if|endif|pragma)/;
const commentCount = (code: string) => code.split("\n").filter((l) => COMMENT.test(l) && !SKIP.test(l) && (COMMENT.exec(l)?.[1] ?? "") !== "").length;
const PT_WORDS = /\b(você|voce|então|nesta|para o|para a|quando|porque|número|números|leia|imprima)\b/i;

describe("trilhas em inglês", () => {
  it("todo item tem tradução com a mesma estrutura do original", () => {
    for (const it of ITEMS) {
      const tr = ({ ...en.items, ...PY_EN } as Record<string, Record<string, unknown>>)[it.id];
      expect(tr, `falta tradução de ${it.id}`).toBeTruthy();
      if (!tr) continue;
      expect(String(tr.title).length, it.id).toBeGreaterThan(2);
      const out = loc(it, "en");
      expect(out.id).toBe(it.id);
      if (it.kind === "lesson" && out.kind === "lesson") {
        expect(fences(out.body), `${it.id}: blocos de código`).toBe(fences(it.body));
        expect(out.body.split("\n").length / it.body.split("\n").length, `${it.id}: tamanho`).toBeGreaterThan(0.6);
      }
      if ((it.kind === "program" || it.kind === "lab") && (out.kind === "program" || out.kind === "lab")) {
        // o código inicial só muda nos comentários: mesma quantidade de linhas e de comentários
        expect(out.starter.split("\n").length, `${it.id}: linhas do código inicial`).toBe(it.starter.split("\n").length);
        const py = it.id.startsWith("py-");
        expect((tr.c as string[] | undefined)?.length ?? 0, `${it.id}: comentários`).toBe(py ? commentsOf(it.starter).length : commentCount(it.starter));
        const strip = (s: string) => (py ? s.split("\n").map((l) => { const i = pyCommentStart(l); return i < 0 ? l : l.slice(0, i + 1); }).join("\n") : s.replace(/(\/\/|#).*$/gm, "$1"));
        expect(strip(out.starter)).toBe(strip(it.starter));
        if (it.kind === "program" && out.kind === "program") expect(out.tests).toEqual(it.tests);
      }
      if (it.kind === "quiz" && out.kind === "quiz") {
        expect(out.questions.length).toBe(it.questions.length);
        out.questions.forEach((q, i) => {
          const o = it.questions[i];
          expect(q.type).toBe(o?.type);
          if (q.type === "choice" && o?.type === "choice") {
            expect(q.options.length).toBe(o.options.length);
            expect(q.answer).toBe(o.answer);
          }
          if (q.type === "order" && o?.type === "order") expect(q.items.length).toBe(o.items.length);
          if (q.type === "num" && o?.type === "num") {
            expect(q.answer).toBe(o.answer);
            expect(q.verify).toBe(o.verify);
          }
        });
      }
    }
  });

  it("não sobrou português nos textos principais", () => {
    const bad: string[] = [];
    for (const it of ITEMS) {
      const out = loc(it, "en");
      const text = out.kind === "lesson" ? out.body.replace(/```[\s\S]*?```/g, "") : out.kind === "quiz" ? out.questions.map((q) => `${q.q} ${q.explain}`).join(" ") : `${out.brief} ${out.hint}`;
      if (PT_WORDS.test(`${out.title} ${text}`)) bad.push(it.id);
    }
    expect(bad).toEqual([]);
  });

  it("títulos de trilhas e módulos traduzidos; português fica como está", () => {
    for (const t of ALL_TRACKS) {
      expect(trackTitle(t, "en")).not.toBe(t.title);
      expect(trackBlurb(t, "en")).not.toBe(t.blurb);
      expect(trackTitle(t, "pt")).toBe(t.title);
      for (const m of t.modules) {
        expect(moduleTitle(t, m, "en"), m.id).not.toBe(m.title);
        expect(moduleTitle(t, m, "pt")).toBe(m.title);
      }
    }
    const first = ITEMS[0];
    expect(first && loc(first, "pt")).toBe(first);
  });

  it("comentários do código inicial: troca só o texto do comentário", () => {
    const c = "int main(void) {\n    // escreva aqui\n    return 0; // fim\n}\n#include <stdio.h>\n";
    expect(translateComments(c, ["write here", "end"])).toBe("int main(void) {\n    // write here\n    return 0; // end\n}\n#include <stdio.h>\n");
    const a = "main:\n    mov rax, 1   # um\n    # dois\n    ret\n";
    expect(translateComments(a, ["one", "two"])).toBe("main:\n    mov rax, 1   # one\n    # two\n    ret\n");
    expect(translateComments(c, undefined)).toBe(c);
  });
});
