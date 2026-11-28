import { describe, expect, it } from "vitest";
import { addrOf, parseGdbValue } from "./memviz";

describe("parseGdbValue", () => {
  it("scalar", () => {
    expect(parseGdbValue("42")).toEqual({ kind: "scalar", text: "42" });
    expect(parseGdbValue("3.14")).toEqual({ kind: "scalar", text: "3.14" });
    expect(parseGdbValue("65 'A'")).toEqual({ kind: "scalar", text: "65 'A'" });
  });
  it("array", () => {
    const n = parseGdbValue("{4, 8, 15}");
    expect(n.kind).toBe("array");
    if (n.kind === "array") expect(n.items.map((i) => (i.kind === "scalar" ? i.text : "?"))).toEqual(["4", "8", "15"]);
  });
  it("repeats", () => {
    const n = parseGdbValue("{1, 0 <repeats 4 times>}");
    expect(n.kind === "array" && n.items.length).toBe(5);
  });
  it("struct with string field and nested array", () => {
    const n = parseGdbValue('{codinome = "ghost", nivel = 7, xs = {1, 2}}');
    expect(n.kind).toBe("struct");
    if (n.kind === "struct") {
      expect(n.fields.map((f) => f.name)).toEqual(["codinome", "nivel", "xs"]);
      expect(n.fields[2]?.value.kind).toBe("array");
      expect(n.fields[0]?.value).toEqual({ kind: "scalar", text: '"ghost"' });
    }
  });
  it("pointer with and without string", () => {
    const p = parseGdbValue("0x7ffe1234");
    expect(p).toMatchObject({ kind: "pointer", addr: "0x7ffe1234" });
    const s = parseGdbValue('0x5555 "oi"');
    expect(s).toMatchObject({ kind: "pointer", str: '"oi"' });
    expect(parseGdbValue("(int *) 0x7ffe1234")).toMatchObject({ kind: "pointer", addr: "0x7ffe1234" });
  });
  it("commas inside strings do not split", () => {
    const n = parseGdbValue('{"a,b", "c"}');
    expect(n.kind === "array" && n.items.length).toBe(2);
  });
  it("addrOf", () => {
    expect(addrOf("(int *) 0x10")).toBe(16n);
    expect(addrOf("nada")).toBeNull();
  });
});
