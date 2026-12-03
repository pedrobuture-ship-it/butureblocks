import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { Circuit, VT } from "./engine";
import { parseSpice } from "./spicetext";

function build(text: string): { c: Circuit; v: (n: string) => number; names: string[] } {
  const nl = parseSpice(text);
  const c = new Circuit(nl);
  return { c, v: () => 0, names: nl.names };
}
function op(text: string) {
  const { c, names } = build(text);
  const r = c.op();
  expect(r.ok, "convergiu").toBe(true);
  const v = (n: string): number => r.v[names.findIndex((x) => x.toLowerCase() === n.toLowerCase())] as number;
  const i = (el: string, k = 0): number => (c.terms(el, r.x) as number[])[k] as number;
  return { c, r, v, i };
}
const near = (a: number, b: number, rel = 1e-6, abs = 1e-9) => expect(Math.abs(a - b), `${a} ≈ ${b}`).toBeLessThanOrEqual(abs + rel * Math.abs(b));

describe("ponto de operação: teoria", () => {
  it("divisor de tensão", () => {
    const { v } = op("V1 in 0 12\nR1 in out 1k\nR2 out 0 2k");
    near(v("out"), 8);
  });
  it("Ohm, potência e corrente da fonte", () => {
    const { i } = op("V1 a 0 10\nR1 a 0 2k");
    near(i("R1"), 5e-3);
    near(i("V1"), -5e-3); // entra pelo + com sinal de fonte que entrega
  });
  it("nodal com fonte de corrente e dependente", () => {
    // I1 = 2 mA em n1; R1=1k de n1 ao terra; E1 = 3·v(n1) em n2; R2=1k de n2 ao terra
    const { v } = op("I1 0 n1 2m\nR1 n1 0 1k\nE1 n2 0 n1 0 3\nR2 n2 0 1k");
    near(v("n1"), 2);
    near(v("n2"), 6);
  });
  it("diodo de queda constante em série", () => {
    const { v, i } = op("V1 in 0 12\nR1 in a 2.2k\nD1 a 0 d\n.model d PWLD(vf=0.7)");
    near(v("a"), 0.7);
    near(i("R1"), (12 - 0.7) / 2200);
  });
  it("diodo ideal polarizado ao contrário não conduz", () => {
    const { i, v } = op("V1 in 0 12\nR1 in a 1k\nD1 0 a d\n.model d PWLD(vf=0)");
    near(i("R1"), 0, 1e-6, 1e-9);
    near(v("a"), 12, 1e-6);
  });
  it("Zener regulador", () => {
    const { v, i } = op("V1 in 0 12\nR1 in a 330\nD1 0 a z\nR2 a 0 1k\n.model z PWLD(vf=0.7 vz=5.1)");
    near(v("a"), 5.1);
    near(i("R1"), (12 - 5.1) / 330);
  });
  it("diodo de Shockley: a corrente bate com a solução escalar", () => {
    const { v } = op("V1 in 0 5\nR1 in a 1k\nD1 a 0 dm\n.model dm D(Is=1e-14 N=1)");
    let x = 0.7;
    for (let k = 0; k < 100; k++) {
      const f = (5 - x) / 1000 - 1e-14 * (Math.exp(x / VT) - 1);
      const d = -1 / 1000 - (1e-14 / VT) * Math.exp(x / VT);
      x -= f / d;
    }
    near(v("a"), x, 1e-6);
  });
  it("BJT simples: polarização por divisor de tensão", () => {
    const { v, i } = op(`VCC vcc 0 12\nR1 vcc b 47k\nR2 b 0 10k\nRC vcc c 2.2k\nRE e 0 1k\nQ1 c b e m\n.model m NPNS(beta=100 vbe=0.7 vcesat=0.2)`);
    const vth = (12 * 10) / 57;
    const rth = (47 * 10) / 57;
    const ib = (vth - 0.7) / (rth * 1e3 + 101 * 1e3);
    near(i("Q1", 1), ib, 1e-5);
    near(v("c"), 12 - 100 * ib * 2200, 1e-5);
    near(v("e"), 101 * ib * 1000, 1e-5);
  });
  it("BJT simples: saturação", () => {
    const { v, c, r } = op(`VCC vcc 0 10\nRB vcc b 10k\nRC vcc c 1k\nQ1 c b 0 m\n.model m NPNS(beta=100 vbe=0.7 vcesat=0.2)`);
    near(v("c"), 0.2, 1e-6);
    expect(c.region("Q1", r.x)).toBe("saturation");
  });
  it("BJT PNP simples", () => {
    const { v, c, r } = op(`VCC vcc 0 10\nRB b 0 100k\nRE vcc e 1k\nQ1 0 b e m\n.model m PNPS(beta=100 vbe=0.7 vcesat=0.2)`);
    expect(c.region("Q1", r.x)).not.toBe("cutoff");
    expect(v("e")).toBeGreaterThan(v("b"));
  });
  it("MOSFET em saturação", () => {
    // VDD=10, RD=1k, Vgs=3 (fonte de tensão), k=2m, Vt=1: Id = k/2·(2)² = 4 mA → Vd = 6 V
    const { v, c, r } = op(`VDD vdd 0 10\nVG g 0 3\nRD vdd d 1k\nM1 d g 0 0 mn\n.model mn NMOS(Vto=1 Kp=2m)`);
    near(v("d"), 6, 1e-6);
    expect(c.region("M1", r.x)).toBe("saturation");
  });
  it("MOSFET canal P", () => {
    const { v } = op(`VDD vdd 0 10\nVG g 0 7\nRD d 0 1k\nM1 d g vdd vdd mp\n.model mp PMOS(Vto=-1 Kp=2m)`);
    // |Vgs| = 3 → Id = 4 mA → Vd = 4 V
    near(v("d"), 4, 1e-5);
  });
  it("JFET: corrente de dreno de saturação", () => {
    // Idss = 8 mA (beta = 2m, vto = -2); Vgs = 0 ⇒ Id = 8 mA; Vd = 15 − 8m·1k = 7
    const { v } = op(`VDD vdd 0 15\nRD vdd d 1k\nJ1 d 0 0 jn\n.model jn NJF(Vto=-2 Beta=2m)`);
    near(v("d"), 7, 1e-5);
  });
  it("amp-op ideal inversor: ganho −R2/R1", () => {
    const { v } = op("V1 in 0 0.5\nR1 in n 1k\nR2 n out 4.7k\nO1 0 n out");
    near(v("out"), -0.5 * 4.7, 1e-9);
  });
  it("amp-op ideal não inversor: ganho 1 + R2/R1", () => {
    const { v } = op("V1 in 0 0.5\nR1 n 0 1k\nR2 n out 9k\nO1 in n out");
    near(v("out"), 5, 1e-9);
  });
  it("amp-op satura nos trilhos", () => {
    const { v, c, r } = op("V1 in 0 2\nR1 in n 1k\nR2 n out 10k\nO1 0 n out vhi=13 vlo=-13");
    near(v("out"), -13, 1e-9);
    expect(c.region("O1", r.x)).toBe("sat-");
  });
  it("amp-op de ganho finito", () => {
    const { v } = op("V1 in 0 1\nR1 in n 1k\nR2 n out 10k\nO1 0 n out a0=1e5 rout=75");
    near(v("out"), -10 * (1 / (1 + 11 / 1e5)), 1e-4);
  });
  it("transformador ideal", () => {
    const { v } = op("V1 p 0 10\nT1 p 0 s 0 5\nR1 s 0 100");
    near(v("s"), 2, 1e-9);
  });
  it("regulador 78xx regula e cai em dropout", () => {
    const ok = op("V1 in 0 12\nY1 in out 0\nR1 out 0 100\n");
    near(ok.v("out"), 5, 1e-3);
    // com 6 V na entrada, falta folga (dropout de 2 V): a saída segue a entrada menos o dropout
    const dropped = op("V1 in 0 6\nY1 in out 0\nR1 out 0 100\n");
    near(dropped.v("out"), 4, 0.1);
  });
  it("ponte retificadora ideal converge", () => {
    const { v } = op("V1 a b 10\nR9 b 0 1meg\nD1 a p d\nD2 b p d\nD3 n a d\nD4 n b d\nRL p n 1k\nRn n 0 1meg\n.model d PWLD(vf=0.7)");
    near(v("p") - v("n"), 10 - 1.4, 1e-3, 1e-3);
  });
});

describe("transitório e CA", () => {
  it("carga do RC acompanha 1 − e^(−t/τ)", () => {
    const { c, names } = build("V1 in 0 5\nR1 in out 1k\nC1 out 0 1u ic=0");
    const tau = 1e-3;
    const res = c.tran(5 * tau, tau / 200);
    const k = names.indexOf("out");
    const idx = res.t.findIndex((t) => t >= tau);
    const got = (res.v[k] as number[])[idx] as number;
    near(got, 5 * (1 - Math.exp(-(res.t[idx] as number) / tau)), 2e-3, 1e-3);
  });
  it("RL: corrente sobe com τ = L/R", () => {
    const { c } = build("V1 in 0 10\nR1 in a 100\nL1 a 0 10m ic=0");
    const tau = 1e-4;
    const res = c.tran(5 * tau, tau / 200, 1, ["L1"]);
    const idx = res.t.findIndex((t) => t >= tau);
    near((res.i.L1 as number[])[idx] as number, 0.1 * (1 - Math.exp(-(res.t[idx] as number) / tau)), 3e-3, 1e-6);
  });
  it("retificador de meia onda com diodo de queda constante", () => {
    const { c, names } = build("V1 a 0 sin(0 10 1k)\nD1 a b d\nRL b 0 1k\n.model d PWLD(vf=0.7)");
    const res = c.tran(2e-3, 1e-5);
    const k = names.indexOf("b");
    const vb = res.v[k] as number[];
    near(Math.max(...vb), 9.3, 1e-3, 1e-3);
    expect(Math.min(...vb)).toBeGreaterThan(-1e-6);
  });
  it("retificador com filtro: o capacitor segura a tensão", () => {
    const { c, names } = build("V1 a 0 sin(0 10 60)\nD1 a b d\nC1 b 0 1000u\nRL b 0 1k\n.model d PWLD(vf=0.7)");
    const res = c.tran(0.1, 1e-4);
    const vb = res.v[names.indexOf("b")] as number[];
    const tail = vb.slice(Math.floor(vb.length / 2));
    expect(Math.max(...tail)).toBeGreaterThan(9.2);
    expect(Math.min(...tail)).toBeGreaterThan(7.5);
  });
  it("passa-baixa RC em CA: |H| = 1/√(1+(ωRC)²)", () => {
    const { c, names } = build("V1 in 0 0 ac 1\nR1 in out 1k\nC1 out 0 1u");
    const fs = [10, 159.15, 1000, 10000];
    const res = c.ac(fs);
    const k = names.indexOf("out");
    fs.forEach((f, j) => {
      const w = 2 * Math.PI * f * 1e-3;
      const mag = Math.hypot((res.re[k] as number[])[j] as number, (res.im[k] as number[])[j] as number);
      near(mag, 1 / Math.sqrt(1 + w * w), 1e-6);
    });
  });
  it("amp-op real com polo: o ganho cai em GBW/ganho de malha fechada", () => {
    const { c, names } = build("V1 in 0 0 ac 1\nR1 in n 1k\nR2 n out 9k\nO1 0 n out a0=2e5 gbw=1meg");
    const res = c.ac([100, 1e5]);
    const k = names.indexOf("out");
    const mag = (j: number) => Math.hypot((res.re[k] as number[])[j] as number, (res.im[k] as number[])[j] as number);
    near(mag(0), 9, 1e-3);
    near(mag(1), 9 / Math.sqrt(1 + (1e5 / (1e6 / 10)) ** 2), 2e-2);
  });
  it("555 astável oscila perto de 1,44/((R1+2R2)C)", () => {
    const { c, names } = build("VCC vcc 0 5\nR1 vcc dis 1k\nR2 dis thr 10k\nC1 thr 0 100n\nRtr thr trig 1\nN1 0 trig out vcc ctrl thr dis vcc\nCc ctrl 0 10n\nRl out 0 100k");
    const f = 1.44 / ((1e3 + 2 * 1e4) * 1e-7);
    const res = c.tran(6 / f, 1 / f / 400);
    const vo = res.v[names.indexOf("out")] as number[];
    let rises = 0;
    const ts: number[] = [];
    for (let k = 1; k < vo.length; k++) if ((vo[k - 1] as number) < 2.5 && (vo[k] as number) >= 2.5) {
      rises++;
      ts.push(res.t[k] as number);
    }
    expect(rises).toBeGreaterThanOrEqual(4);
    const per = ((ts[ts.length - 1] as number) - (ts[1] as number)) / (ts.length - 2);
    near(1 / per, f, 0.08);
  });
});

/* ─────────── contra o ngspice (se estiver instalado) ─────────── */
const hasSpice = spawnSync("ngspice", ["-v"]).status === 0;

function ngOp(text: string, nodes: string[]): Record<string, number> {
  const dir = mkdtempSync(join(tmpdir(), "ngs-"));
  const file = join(dir, "c.cir");
  const body = `${text}\n.control\nset noaskquit\nop\n${nodes.map((n) => `print v(${n})`).join("\n")}\nquit\n.endc\n.end\n`;
  writeFileSync(file, `* teste\n${body}`);
  const out = execFileSync("ngspice", ["-b", file], { encoding: "utf8" });
  const res: Record<string, number> = {};
  for (const n of nodes) {
    const m = new RegExp(`v\\(${n}\\)\\s*=\\s*([-+0-9.e]+)`, "i").exec(out);
    res[n] = m ? Number(m[1]) : NaN;
  }
  return res;
}

describe.skipIf(!hasSpice)("contra o ngspice", () => {
  const cmp = (name: string, text: string, nodes: string[], rel = 2e-3, abs = 1e-4) =>
    it(name, () => {
      const ng = ngOp(text, nodes);
      const { c, names } = build(text);
      const r = c.op();
      expect(r.ok).toBe(true);
      for (const n of nodes) {
        const mine = r.v[names.findIndex((x) => x.toLowerCase() === n.toLowerCase())] as number;
        near(mine, ng[n] as number, rel, abs);
      }
    });
  cmp("diodo 1N4148 com Rs", "V1 in 0 5\nR1 in a 1k\nD1 a 0 dm\n.model dm D(Is=2.52n N=1.752)", ["a"]);
  cmp("BJT 2N2222: polarização por divisor", "VCC vcc 0 12\nR1 vcc b 47k\nR2 b 0 10k\nRC vcc c 2.2k\nRE e 0 1k\nQ1 c b e q\n.model q NPN(Is=14.34f Bf=255.9 Br=6.092 Vaf=74.03)", ["b", "c", "e"], 5e-3, 1e-3);
  cmp("BJT: emissor comum com realimentação de coletor", "VCC vcc 0 9\nRC vcc c 1k\nRB c b 220k\nQ1 c b 0 q\n.model q NPN(Is=1e-14 Bf=150 Vaf=100)", ["b", "c"], 5e-3, 1e-3);
  cmp("PNP", "VCC vcc 0 12\nRB b 0 100k\nRE vcc e 1k\nRC c 0 2k\nQ1 c b e q\n.model q PNP(Is=1e-14 Bf=100 Vaf=60)", ["b", "c", "e"], 5e-3, 1e-3);
  cmp("MOSFET nível 1 com lambda", "VDD vdd 0 12\nR1 vdd g 1meg\nR2 g 0 470k\nRD vdd d 2.2k\nRS s 0 1k\nM1 d g s s mn\n.model mn NMOS(Vto=1.5 Kp=4m Lambda=0.02)", ["g", "d", "s"], 2e-3, 1e-4);
  cmp("JFET com autopolarização", "VDD vdd 0 15\nRD vdd d 2.2k\nRG g 0 1meg\nRS s 0 680\nJ1 d g s jn\n.model jn NJF(Vto=-3 Beta=1.2m Lambda=0.01)", ["d", "g", "s"], 2e-3, 1e-4);
  cmp("dois estágios BJT acoplados", "VCC vcc 0 12\nR1 vcc b1 100k\nR2 b1 0 22k\nRC1 vcc c1 4.7k\nRE1 e1 0 1k\nQ1 c1 b1 e1 q\nR3 vcc b2 47k\nR4 b2 0 10k\nRC2 vcc c2 2.2k\nRE2 e2 0 560\nQ2 c2 b2 e2 q\nRx c1 c2 1meg\n.model q NPN(Is=14.34f Bf=255.9 Br=6.092 Vaf=74.03)", ["c1", "c2", "e2"], 5e-3, 1e-3);
});
