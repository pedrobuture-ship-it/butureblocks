import type { CodeMode } from "@/lib/modes";
import { ASM_TRACKS } from "./asm/tracks";
import { algoritmos } from "./content/algoritmos";
import { ed1 } from "./content/ed1";
import { analise } from "./content/analise";
import { ed2 } from "./content/ed2";
import type { Item, Track } from "./types";

/** Trilhas de C. */
export const TRACKS: Track[] = [algoritmos, ed1, ed2, analise];
export { ASM_TRACKS };
export const ALL_TRACKS: Track[] = [...TRACKS, ...ASM_TRACKS];

const itemsIn = (ts: Track[]): Item[] => ts.flatMap((t) => t.modules.flatMap((m) => m.items));
export const C_ITEMS: Item[] = itemsIn(TRACKS);
export const ASM_ITEMS: Item[] = itemsIn(ASM_TRACKS);
export const ITEMS: Item[] = [...C_ITEMS, ...ASM_ITEMS];

const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const ASM_IDS = new Set(ASM_ITEMS.map((i) => i.id));
export const getItem = (id: string | null | undefined): Item | undefined => (id ? BY_ID.get(id) : undefined);
export const modeOfItem = (id: string): CodeMode => (ASM_IDS.has(id) ? "asm" : "c");
export const trackOf = (id: string): Track | undefined => ALL_TRACKS.find((t) => t.modules.some((m) => m.items.some((i) => i.id === id)));
export const tracksOf = (mode: CodeMode): Track[] => (mode === "asm" ? ASM_TRACKS : TRACKS);
export const itemsOfMode = (mode: CodeMode): Item[] => (mode === "asm" ? ASM_ITEMS : C_ITEMS);
export const xpOfTrack = (t: Track): number => t.modules.reduce((s, m) => s + m.items.reduce((a, i) => a + i.xp, 0), 0);
export const totalXpOf = (mode: CodeMode): number => itemsOfMode(mode).reduce((s, i) => s + i.xp, 0);
/** XP total das trilhas de C (compatibilidade). */
export const TOTAL_XP = totalXpOf("c");
export const itemsOfTrack = (t: Track): Item[] => t.modules.flatMap((m) => m.items);
