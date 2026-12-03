// O caderno de cada exercício (texto e traços da caneta) guardado no próprio aparelho, e as variáveis que ele deixa disponíveis.
import { create } from "zustand";
import type { Cx } from "./calc";

export interface Stroke {
  /** pontos x,y,pressão em unidades do caderno (px lógicos) */
  p: number[];
  w: number;
  c: string;
}
export interface Notes {
  text: string;
  ink: Stroke[];
}

const KEY = "buture.circ.notes.";
export function loadNotes(key: string): Notes {
  try {
    const raw = localStorage.getItem(KEY + key);
    if (raw) {
      const o = JSON.parse(raw) as Partial<Notes>;
      return { text: typeof o.text === "string" ? o.text : "", ink: Array.isArray(o.ink) ? o.ink : [] };
    }
  } catch {
    /* ignore */
  }
  return { text: "", ink: [] };
}
export function saveNotes(key: string, n: Notes): void {
  try {
    if (n.text === "" && n.ink.length === 0) localStorage.removeItem(KEY + key);
    else localStorage.setItem(KEY + key, JSON.stringify(n));
  } catch {
    /* sem espaço: ignora */
  }
}
export function allNotes(): Record<string, Notes> {
  const out: Record<string, Notes> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(KEY)) out[k.slice(KEY.length)] = loadNotes(k.slice(KEY.length));
    }
  } catch {
    /* ignore */
  }
  return out;
}

/** As variáveis do caderno em uso, para as respostas poderem citar "= Ic". */
export const useSheetVars = create<{ vars: Map<string, Cx>; set: (v: Map<string, Cx>) => void }>((set) => ({ vars: new Map(), set: (vars) => set({ vars }) }));
