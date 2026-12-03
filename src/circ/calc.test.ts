import { describe, expect, it } from "vitest";
import { cabs, carg, evalAnswer, evalSheet, fmtCx } from "./calc";
import { fmtEng, fmtUnit, nearestSeries, parseNum, parseQuantity } from "./num";

const val = (src: string, last = true): number => {
  const { lines } = evalSheet(src);
  const l = last ? lines[lines.length - 1] : lines[0];
  if (!l?.val) throw new Error(JSON.stringify(l));
  return l.val.re;
};

describe("números de engenharia", () => {
  it("lê prefixos, vírgula e 4k7", () => {
    expect(parseNum("2,2k")).toBeCloseTo(2200);
    expect(parseNum("4k7")).toBeCloseTo(4700);
    expect(parseNum("100u")).toBeCloseTo(1e-4);
    expect(parseNum("1e-3")).toBeCloseTo(1e-3);
    expect(parseNum("2,2 meg")).toBeCloseTo(2.2e6);
    expect(parseNum("abc")).toBeNull();
  });
  it("lê unidades", () => {
    expect(parseQuantity("700 mV")?.value).toBeCloseTo(0.7);
    expect(parseQuantity("0,7 V")).toEqual({ value: 0.7, unit: "V" });
    expect(parseQuantity("5,1kΩ")).toEqual({ value: 5100, unit: "Ω" });
    expect(parseQuantity("12")).toEqual({ value: 12, unit: "" });
    expect(parseQuantity("3 mA")?.unit).toBe("A");
    expect(parseQuantity("1 Hz")).toEqual({ value: 1, unit: "Hz" });
    expect(parseQuantity("2 m")?.value).toBeCloseTo(0.002);
  });
  it("formata em engenharia", () => {
    expect(fmtEng(0.005136)).toBe("5,136 m");
    expect(fmtEng(2200)).toBe("2,2 k");
    expect(fmtEng(0)).toBe("0");
    expect(fmtEng(12)).toBe("12");
    expect(fmtUnit(0.005136, "A")).toBe("5,136 mA");
    expect(fmtUnit(8, "V")).toBe("8 V");
  });
  it("a série comercial", () => {
    expect(nearestSeries(2100)).toBeCloseTo(2200, 0);
    expect(nearestSeries(4800, [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2])).toBeCloseTo(4700);
  });
});

describe("caderno", () => {
  it("contas e variáveis", () => {
    expect(val("Vs = 12\nR1 = 2,2k\nVs / R1")).toBeCloseTo(12 / 2200);
    expect(val("a = 3\nb = a^2 + 1")).toBe(10);
  });
  it("paralelo liga mais forte que a soma", () => {
    expect(val("1k || 1k + 500")).toBeCloseTo(1000);
    expect(val("2k || 3k * 2")).toBeCloseTo((2000 * 6000) / 8000);
    expect(val("par(1k; 1k; 1k)")).toBeCloseTo(1000 / 3);
  });
  it("prefixos e unidades coladas", () => {
    expect(val("12V / 2,2kΩ")).toBeCloseTo(12 / 2200);
    expect(val("4k7 + 300")).toBeCloseTo(5000);
    expect(val("100u * 10k")).toBeCloseTo(1);
  });
  it("complexos e polar", () => {
    const { lines } = evalSheet("z = 100 + j*2*pi*60*0,5\n10∠30");
    const z = lines[0]?.val;
    expect(z?.re).toBe(100);
    expect(z?.im).toBeCloseTo(2 * Math.PI * 30);
    const p = lines[1]?.val;
    expect(cabs(p as { re: number; im: number })).toBeCloseTo(10);
    expect((carg(p as { re: number; im: number }) * 180) / Math.PI).toBeCloseTo(30);
    expect(val("mag(3 + 4j)")).toBe(5);
    expect(val("ang(1 + j)")).toBeCloseTo(45);
    expect(val("sin(30°)")).toBeCloseTo(0.5);
    expect(val("dB(10)")).toBeCloseTo(20);
  });
  it("potência e raiz", () => {
    expect(val("2^10")).toBe(1024);
    expect(val("-2^2")).toBe(-4);
    expect(val("sqrt(16)")).toBe(4);
    expect(val("10²")).toBe(100);
  });
  it("mostra o resultado de cada linha, ignora comentário e linha vazia", () => {
    const { lines } = evalSheet("# oi\n\nx = 2\nx*3");
    expect(lines.map((l) => l.kind)).toEqual(["comment", "blank", "assign", "expr"]);
  });
  it("erros em português e inglês com sugestão", () => {
    const { lines } = evalSheet("R1 = 1k\nR3 + 1\nfoo(2)\n(1+2\n2 +");
    expect(lines[1]?.kind).toBe("error");
    expect(lines[1]?.err?.pt).toContain("R1");
    expect(lines[2]?.err?.pt).toContain("não existe");
    expect(lines[3]?.err?.pt).toContain(")");
    expect(lines[4]?.err?.en).toContain("ends too early");
  });
  it("função do circuito recebe nomes", () => {
    const { lines } = evalSheet("v(a; b) * 2", (name, args) => (name === "v" && args[0] === "a" && args[1] === "b" ? { re: 3, im: 0 } : undefined), new Set(["v"]));
    expect(lines[0]?.val?.re).toBe(6);
  });
  it("divisão por zero", () => {
    expect(evalSheet("1/0").lines[0]?.kind).toBe("error");
  });
  it("respostas", () => {
    const vars = new Map([["Ic", { re: 0.001287, im: 0 }]]);
    expect(evalAnswer("= Ic", vars)).toEqual({ ok: true, val: { re: 0.001287, im: 0 } });
    const r = evalAnswer("(12-0,7)/2,2k", vars);
    expect(r.ok && r.val.re).toBeCloseTo(0.005136, 5);
    expect(evalAnswer("", vars).ok).toBe(false);
    expect(evalAnswer("0,7 V", vars)).toEqual({ ok: true, val: { re: 0.7, im: 0 } });
    expect(evalAnswer("700 mV", vars).ok).toBe(true);
    expect(fmtCx({ re: 3, im: 4 })).toContain("5∠53,13°");
  });
});
