import { describe, expect, it } from "vitest";
import { parse } from "./Markdown";
import { ITEMS } from "./tracks";

describe("markdown das aulas", () => {
  it("reconhece blocos", () => {
    const b = parse("## Título\n\nTexto com `código`.\n\n- um\n- dois\n\n1. a\n2. b\n\n```c\nint x;\n```\n\n| A | B |\n|---|---|\n| 1 | 2 |\n");
    expect(b.map((x) => x.t)).toEqual(["h", "p", "ul", "ol", "code", "table"]);
    const t = b[5];
    expect(t && t.t === "table" && t.rows).toEqual([["1", "2"]]);
  });
  it("toda aula tem estrutura e nenhum bloco de código ficou aberto", () => {
    for (const it of ITEMS) {
      if (it.kind !== "lesson") continue;
      const fences = (it.body.match(/^```/gm) ?? []).length;
      expect(fences % 2, `${it.id}: cerca de código sem fechar`).toBe(0);
      const blocks = parse(it.body);
      expect(blocks.length, it.id).toBeGreaterThan(2);
      for (const bl of blocks) if (bl.t === "table") expect(bl.rows.length, `${it.id}: tabela vazia`).toBeGreaterThan(0);
    }
  });
});
