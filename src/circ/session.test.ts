import { describe, expect, it } from "vitest";
import { evalSheet } from "./calc";
import { parseCir, serialize, connect, buildNetlist } from "./doc";
import { Session } from "./session";


describe("documento e netlist", () => {
  it("ida e volta do texto .cir", () => {
    const { doc, errors } = parseCir("# oi\n.tran 1m 1u\nR1 R 0,0 r0 2.2k\nQ1 Q 5,5 r90m model=2N2222\nW 0,0 4,0\n@a 4,0\n");
    expect(errors).toEqual([]);
    const again = parseCir(serialize(doc)).doc;
    expect(again.parts.length).toBe(doc.parts.length);
    expect(again.parts[0]?.p.value).toBeCloseTo(2200);
    expect(again.parts[1]?.p.model).toBe("2N2222");
    expect(again.parts[1]?.rot).toBe(1);
    expect(again.parts[1]?.mir).toBe(true);
    expect(again.wires.length).toBe(1);
    expect(again.an.tran).toEqual({ tstop: 1e-3, step: 1e-6 });
  });
  it("erros de leitura em português e inglês", () => {
    const r = parseCir("X1 XYZ 0,0 r0 1\nR1 R 0,0 r45 1k\nW 0,0 3,3");
    expect(r.errors.length).toBe(3);
    expect(r.errors[0]?.pt).toContain("Não conheço");
  });
  it("conectividade: fios, T e cruzamento sem ligação", () => {
    const { doc } = parseCir("V1 V 0,0 r90 10\nR1 R 4,0 r0 1k\nR2 R 0,8 r0 1k\nW 0,0 0,-4\nW 0,-4 4,-4\nW 4,-4 4,0\nGND1 GND 0,4 r0\n");
    const c = connect(doc);
    expect(c.nodes).toBeGreaterThanOrEqual(2);
  });
  it("divisor de tensão desenhado: v(out) = 8 V", () => {
    const text = `V1 V 0,0 r90 12
W 0,0 0,-4
W 0,-4 6,-4
R1 R 6,-4 r90 1k
@out 6,2
R2 R 6,2 r90 2k
W 0,4 0,8
W 0,8 6,8
W 6,6 6,8
GND1 GND 0,8 r0
W 6,0 6,2`;
    const { doc, errors } = parseCir(text);
    expect(errors).toEqual([]);
    const s = new Session(doc);
    expect(s.problems).toEqual([]);
    const sheet = evalSheet("v(out)", s.env().ext, s.env().raw);
    expect(sheet.lines[0]?.val?.re).toBeCloseTo(8, 6);
    expect(evalSheet("i(R1)", s.env().ext, s.env().raw).lines[0]?.val?.re).toBeCloseTo(4e-3, 8);
    expect(evalSheet("p(V1)", s.env().ext, s.env().raw).lines[0]?.val?.re).toBeCloseTo(48e-3, 8);
  });
  it("sem terra: problema explicado", () => {
    const { doc } = parseCir("R1 R 0,0 r0 1k\nV1 V 0,4 r0 5\nW 0,0 0,4\n");
    expect(buildNetlist(doc).problems.length).toBe(1);
  });
});
