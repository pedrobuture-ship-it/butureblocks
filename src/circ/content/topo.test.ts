import { describe, expect, it } from "vitest";
import { evalSheet } from "../calc";
import { parseCir } from "../doc";
import { Session } from "../session";
import { ladder, P, S } from "./lay";
import { astable555, bjtSwitch, bridge, opInv, opNon, opSum, stage } from "./topo";

const mk = (text: string): Session => {
  const { doc, errors } = parseCir(text);
  expect(errors).toEqual([]);
  const s = new Session(doc);
  expect(s.problems).toEqual([]);
  return s;
};
const ev = (s: Session, e: string): number => {
  const env = s.env();
  const r = evalSheet(e, env.ext, env.raw).lines[0];
  if (!r?.val) throw new Error(`${e}: ${JSON.stringify(r)}`);
  return r.val.re;
};

describe("leiautes", () => {
  it("escada: divisor", () => {
    const s = mk(ladder([P("V", "V1", 12), S("R", "R1", "1k", { lab: "a" }), P("R", "R2", "2k")]));
    expect(ev(s, "v(a)")).toBeCloseTo(8, 6);
  });
  it("escada: diodo ao contrário bloqueia", () => {
    const s = mk(ladder([P("V", "V1", 5), S("D", "D1", undefined, { rev: true, x: "model=const07", lab: "a" }), P("R", "R1", "1k")]));
    expect(Math.abs(ev(s, "v(a)"))).toBeLessThan(1e-6);
    const t = mk(ladder([P("V", "V1", 5), S("D", "D1", undefined, { x: "model=const07", lab: "a" }), P("R", "R1", "1k")]));
    expect(ev(t, "v(a)")).toBeCloseTo(4.3, 6);
  });
  it("emissor comum: polarização por divisor", () => {
    const s = mk(stage({ vcc: "12", r1: "47k", r2: "10k", rd: "2.2k", rs: "1k" }));
    // Thevenin: Vth = 12·10/57 = 2,105 V ; Rth = 8,246 k ; Ib = (2,105−0,7)/(8,246k + 101·1k) ; Ic = 100·Ib
    const ib = (12 * (10 / 57) - 0.7) / (47e3 * 10e3 / 57e3 + 101e3);
    expect(ev(s, "i(Q1;c)")).toBeCloseTo(100 * ib, 6);
    expect(ev(s, "v(c)")).toBeCloseTo(12 - 2200 * 100 * ib, 3);
    expect(ev(s, "v(b)")).toBeCloseTo(0.7 + 1000 * 101 * ib, 3);
  });
  it("estágio completo tem as ilhas e os capacitores", () => {
    const s = mk(stage({ vcc: "12", r1: "47k", r2: "10k", rd: "2.2k", rs: "1k", amp: { rl: "10k", cs: "100u" } }));
    expect(ev(s, "v(c)")).toBeGreaterThan(5);
    expect(ev(s, "gain(out; in; 1k)")).toBeGreaterThan(5);
  });
  it("MOSFET com divisor", () => {
    const s = mk(stage({ dev: "M", vcc: "12", r1: "100k", r2: "47k", rd: "3.3k", rs: "1k", p: "model=generic vt=2 k=2m lambda=0" }));
    // Vg = 12·47/147 = 3,837 ; Id = k/2·(Vgs−2)², Vgs = Vg − Id·1k
    const vg = 12 * 47 / 147;
    // x = (a − x)² com x em mA e a = Vg − Vt (resistor de fonte de 1 kΩ)
    const a = vg - 2;
    const x = (2 * a + 1 - Math.sqrt(4 * a + 1)) / 2;
    expect(ev(s, "i(M1;d)")).toBeCloseTo(x * 1e-3, 6);
  });
  it("JFET com polarização automática", () => {
    const s = mk(stage({ dev: "J", vcc: "15", r2: "1Meg", rd: "2.2k", rs: "1k", p: "model=generic idss=8m vp=-3 lambda=0" }));
    let id = 4e-3;
    for (let i = 0; i < 500; i++) id = 0.5 * id + 0.5 * (8e-3 * (1 - (-id * 1000) / -3) ** 2);
    expect(ev(s, "i(J1;d)")).toBeCloseTo(id, 5);
  });
  it("chave BJT satura com base forte e corta sem sinal", () => {
    const on = mk(bjtSwitch({ vcc: "5", vin: "5", rb: "4.7k", rc: "330" }));
    expect(ev(on, "v(c)")).toBeCloseTo(0.2, 2);
    const off = mk(bjtSwitch({ vcc: "5", vin: "0", rb: "4.7k", rc: "330" }));
    expect(ev(off, "v(c)")).toBeCloseTo(5, 3);
    const led = mk(bjtSwitch({ vcc: "5", vin: "5", rb: "4.7k", rc: "330", led: true }));
    expect(ev(led, "i(D1)")).toBeGreaterThan(5e-3);
  });
  it("amplificadores operacionais", () => {
    expect(ev(mk(opInv({ vin: "0.5", rin: "1k", rf: "10k" })), "v(out)")).toBeCloseTo(-5, 4);
    expect(ev(mk(opNon({ vin: "0.5", rin: "1k", rf: "10k" })), "v(out)")).toBeCloseTo(5.5, 4);
    expect(ev(mk(opSum({ v1: "1", v2: "2", r1: "1k", r2: "2k", rf: "10k" })), "v(out)")).toBeCloseTo(-20, 4);
    const lp = mk(opInv({ vin: "0", gen: "amp=1 freq=1k", rin: "1k", rf: "10k", cf: "1.59n" }));
    expect(ev(lp, "f3db(out; in)")).toBeGreaterThan(8e3);
    expect(ev(lp, "f3db(out; in)")).toBeLessThan(12e3);
  });
  it("555 astável oscila perto da fórmula", () => {
    const s = mk(astable555({ vcc: "5", r1: "1k", r2: "10k", c: "100n" }));
    s.tranSpec = { tstop: 20e-3, step: 2e-6 };
    const f = ev(s, "freq(out)");
    expect(f).toBeGreaterThan(600);
    expect(f).toBeLessThan(780);
  });
  it("ponte retificadora com filtro", () => {
    const s = mk(bridge({ amp: "10", freq: "60", c: "1m", rl: "1k" }));
    s.tranSpec = { tstop: 100e-3, step: 50e-6 };
    expect(ev(s, "vmax(out; 50m)")).toBeGreaterThan(8.4);
    expect(ev(s, "vmax(out; 50m)")).toBeLessThan(8.7);
    expect(ev(s, "ripple(out; 50m)")).toBeGreaterThan(0.05);
    expect(ev(s, "ripple(out; 50m)")).toBeLessThan(0.1);
  });
});
