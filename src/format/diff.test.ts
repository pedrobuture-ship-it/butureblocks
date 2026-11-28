import { describe, expect, it } from "vitest";
import { applyEdits, diffToEdits } from "./diff";

describe("diffToEdits", () => {
  it("returns nothing for equal texts", () => {
    expect(diffToEdits("a\nb", "a\nb")).toEqual([]);
  });
  it("changes only the middle of a reindented line", () => {
    const e = diffToEdits("int x;\n  y();\nz;", "int x;\n    y();\nz;");
    expect(e).toHaveLength(1);
    expect(e[0]).toEqual({ from: 9, to: 9, insert: "  " });
  });
  it("handles insertion at start, middle and end; removal at start, middle and end", () => {
    const cases: [string, string][] = [
      ["b\nc", "a\nb\nc"],
      ["a\nc", "a\nb\nc"],
      ["a\nb", "a\nb\nc"],
      ["a\nb\nc", "b\nc"],
      ["a\nb\nc", "a\nc"],
      ["a\nb\nc", "a\nb"],
      ["", "a"],
      ["a", ""],
      ["a\n", "a"],
      ["a", "a\n"],
    ];
    for (const [o, n] of cases) expect(applyEdits(o, diffToEdits(o, n)), `${JSON.stringify(o)} -> ${JSON.stringify(n)}`).toBe(n);
  });
  it("is correct on 3000 random edits (property test)", () => {
    let seed = 12345;
    const rnd = (n: number) => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed % n;
    };
    const words = ["int x;", "  y();", "}", "{", "", "for (;;)", "    z = 1;", "// c"];
    const mk = () => Array.from({ length: rnd(14) }, () => words[rnd(words.length)]).join("\n");
    for (let t = 0; t < 3000; t++) {
      const o = mk();
      const n = rnd(3) === 0 ? mk() : o.split("\n").map((l) => (rnd(4) === 0 ? l.trim() : rnd(6) === 0 ? "  " + l : l)).filter(() => rnd(9) !== 0).join("\n");
      expect(applyEdits(o, diffToEdits(o, n)), `${JSON.stringify(o)} -> ${JSON.stringify(n)}`).toBe(n);
    }
  });
  it("keeps edits small: unchanged lines are untouched", () => {
    const o = Array.from({ length: 500 }, (_, i) => `line${i};`).join("\n");
    const n = o.replace("line250;", "  line250;");
    const e = diffToEdits(o, n);
    expect(e).toHaveLength(1);
    expect(e[0]?.insert).toBe("  ");
  });
});
