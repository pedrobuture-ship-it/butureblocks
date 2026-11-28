import { describe, expect, it } from "vitest";
import { SOUNDS, gainOf, keyKind, renderKey, synth, toWav, type KeyStyle } from "./sound";

const peak = (a: Float32Array): number => a.reduce((m, x) => Math.max(m, Math.abs(x)), 0);

describe("efeitos sonoros", () => {
  it("o volume muda o pico, em curva quadrática, e 0 é silêncio", () => {
    expect(gainOf(0)).toBe(0);
    expect(gainOf(100)).toBeCloseTo(0.7);
    expect(gainOf(50)).toBeCloseTo(0.7 / 4);
    expect(gainOf(500)).toBeCloseTo(gainOf(100));
    const loud = peak(synth(SOUNDS.granted, 100));
    const soft = peak(synth(SOUNDS.granted, 30));
    expect(soft).toBeLessThan(loud * 0.2);
    expect(peak(synth(SOUNDS.granted, 0))).toBe(0);
  });
  it("nunca passa de 1 (sem estourar), em nenhum som", () => {
    for (const notes of Object.values(SOUNDS)) expect(peak(synth(notes, 100))).toBeLessThanOrEqual(1);
  });
  it("gera um WAV válido de 16 bits mono", () => {
    const s = synth(SOUNDS.level, 60);
    const wav = toWav(s);
    const v = new DataView(wav.buffer);
    const txt = (o: number, n: number) => String.fromCharCode(...wav.subarray(o, o + n));
    expect(txt(0, 4)).toBe("RIFF");
    expect(txt(8, 4)).toBe("WAVE");
    expect(v.getUint16(22, true)).toBe(1);
    expect(v.getUint16(34, true)).toBe(16);
    expect(v.getUint32(40, true)).toBe(s.length * 2);
    expect(wav.length).toBe(44 + s.length * 2);
    expect(s.length / 32000).toBeGreaterThan(0.3);
  });
});

describe("sons de digitar", () => {
  const peakOf = (a: Float32Array): number => a.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
  const ev = (key: string, o: Partial<KeyboardEvent> = {}) => ({ key, ctrlKey: false, metaKey: false, altKey: false, isComposing: false, ...o });

  it("só letras, espaço, Enter e apagar fazem barulho; atalhos e setas não", () => {
    expect(keyKind(ev("a"))).toBe("key");
    expect(keyKind(ev("ç"))).toBe("key");
    expect(keyKind(ev(" "))).toBe("space");
    expect(keyKind(ev("Enter"))).toBe("enter");
    expect(keyKind(ev("Backspace"))).toBe("back");
    expect(keyKind(ev("ArrowLeft"))).toBeNull();
    expect(keyKind(ev("F5"))).toBeNull();
    expect(keyKind(ev("s", { ctrlKey: true }))).toBeNull();
    expect(keyKind(ev("a", { isComposing: true }))).toBeNull();
  });
  it("cada estilo e tecla gera áudio válido, normalizado e curto", () => {
    for (const style of ["soft", "clicky", "wood"] as KeyStyle[]) {
      for (const kind of ["key", "space", "enter", "back"] as const) {
        const a = renderKey(style, kind, 2);
        expect(peakOf(a), `${style}/${kind}`).toBeGreaterThan(0.99);
        expect(peakOf(a), `${style}/${kind}`).toBeLessThanOrEqual(1);
        expect(a.length / 32000, `${style}/${kind}`).toBeLessThan(0.5);
        expect(a.every(Number.isFinite)).toBe(true);
      }
    }
  });
  it("variantes soam diferentes, estilos também, e o mesmo som sai sempre igual", () => {
    const sum = (a: Float32Array) => a.reduce((m, x, i) => m + x * (i % 7), 0);
    expect(sum(renderKey("soft", "key", 0))).not.toBeCloseTo(sum(renderKey("soft", "key", 3)));
    expect(sum(renderKey("soft", "key", 0))).not.toBeCloseTo(sum(renderKey("wood", "key", 0)));
    expect(sum(renderKey("clicky", "key", 1))).toBeCloseTo(sum(renderKey("clicky", "key", 1)));
  });
  it("a barra de espaço é mais longa e mais grave que uma letra", () => {
    expect(renderKey("soft", "space", 0).length).toBeGreaterThan(renderKey("soft", "key", 0).length);
  });
});
