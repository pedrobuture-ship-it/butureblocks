import { describe, expect, it } from "vitest";
import { closure, keys, minimalCover, normalForm, parseFds, synth3nf } from "./norm";

describe("normalização", () => {
  it("fecho e chaves (exemplo clássico)", () => {
    const f = parseFds("A->B; B->C; C->D");
    expect(closure("A", f)).toBe("ABCD");
    expect(keys("ABCD", f)).toEqual(["A"]);
    expect(normalForm("ABCD", f)).toBe("2FN");
  });
  it("duas chaves candidatas", () => {
    const f = parseFds("AB->C; C->A");
    expect(keys("ABC", f)).toEqual(["AB", "BC"]);
    expect(normalForm("ABC", f)).toBe("3FN");
  });
  it("FNBC", () => {
    expect(normalForm("ABC", parseFds("A->B; A->C"))).toBe("FNBC");
  });
  it("dependência parcial viola a 2FN", () => {
    const f = parseFds("AB->C; A->D");
    expect(keys("ABCD", f)).toEqual(["AB"]);
    expect(normalForm("ABCD", f)).toBe("1FN");
  });
  it("cobertura mínima e síntese 3FN", () => {
    const f = parseFds("A->BC; B->C; A->B; AB->C");
    expect(minimalCover(f).map((x) => `${x.l}>${x.r}`).sort()).toEqual(["A>B", "B>C"]);
    expect(synth3nf("ABCD", parseFds("A->B; B->C"))).toEqual(["AD", "AB", "BC"].sort());
  });
});
