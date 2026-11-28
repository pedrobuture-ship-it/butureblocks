import { describe, expect, it } from "vitest";
import { kindFor } from "./uisound";
import { SOUNDS, synth } from "./sound";

const el = (html: string, sel: string): Element => {
  document.body.innerHTML = html;
  return document.querySelector(sel) as Element;
};

describe("som dos cliques", () => {
  it("classifica por tipo de elemento", () => {
    expect(kindFor(el('<div class="menu"><button id="x">Arquivo</button></div>', "#x"))).toBe("open");
    expect(kindFor(el('<div class="navstrip"><button id="x"><svg/></button></div>', "#x"))).toBe("select");
    expect(kindFor(el('<button class="btn" id="x">Ok</button>', "#x"))).toBe("click");
    expect(kindFor(el('<div class="modal-head"><button class="tclose" id="x">x</button></div>', "#x"))).toBe("close");
    expect(kindFor(el('<details><summary id="x">?</summary></details>', "#x"))).toBe("open");
  });
  it("não repete som onde a ação já toca (abas, esquema, campos)", () => {
    expect(kindFor(el('<div class="tabbar"><div class="tab"><span id="x">a</span></div></div>', "#x"))).toBe("none");
    expect(kindFor(el('<div class="scheme"><div class="dropdown"><button id="x">C</button></div></div>', "#x"))).toBe("none");
    expect(kindFor(el('<input type="range" id="x">', "#x"))).toBe("none");
    expect(kindFor(el("<p id='x'>texto</p>", "#x"))).toBe("none");
    expect(kindFor(null)).toBe("none");
  });
});

describe("conjunto de sons", () => {
  it("todos geram áudio sem estourar, e os de interface são mais baixos que os de resultado", () => {
    const peak = (a: Float32Array) => a.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
    for (const [name, notes] of Object.entries(SOUNDS)) {
      const p = peak(synth(notes, 100));
      expect(p, name).toBeGreaterThan(0.05);
      expect(p, name).toBeLessThanOrEqual(1);
    }
    expect(peak(synth(SOUNDS.click, 80))).toBeLessThan(peak(synth(SOUNDS.granted, 80)));
    expect(peak(synth(SOUNDS.tab0, 80))).toBeLessThan(peak(synth(SOUNDS.granted, 80)));
  });
  it("as quatro notas de troca de aba são diferentes (soam como sinos de vento)", () => {
    const freqs = [SOUNDS.tab0, SOUNDS.tab1, SOUNDS.tab2, SOUNDS.tab3].map((n) => n[0]?.f);
    expect(new Set(freqs).size).toBe(4);
  });
});
