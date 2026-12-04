import type { CodeMode } from "@/lib/modes";
import { ASM_TRACKS } from "./asm/tracks";
import { PY_TRACKS } from "./py/tracks";
import { CIRC_TRACKS } from "@/circ/content/tracks";
import { SQL_TRACKS } from "@/sql/content/tracks";
import { algoritmos } from "./content/algoritmos";
import { ed1 } from "./content/ed1";
import { analise } from "./content/analise";
import { ed2 } from "./content/ed2";
import { BOOK_ITEMS, BOOK_PY_IDS, BOOK_TRACKS } from "@/library/books";
import type { Item, Track } from "./types";

/** Trilhas de C. */
export const TRACKS: Track[] = [algoritmos, ed1, ed2, analise];
export { ASM_TRACKS, PY_TRACKS, CIRC_TRACKS, SQL_TRACKS };
export { BOOK_TRACKS };
/** As trilhas de estudo mais os livros da Biblioteca (que não aparecem na barra lateral). */
export const ALL_TRACKS: Track[] = [...TRACKS, ...ASM_TRACKS, ...PY_TRACKS, ...CIRC_TRACKS, ...SQL_TRACKS, ...BOOK_TRACKS];

const itemsIn = (ts: Track[]): Item[] => ts.flatMap((t) => t.modules.flatMap((m) => m.items));
export const C_ITEMS: Item[] = itemsIn(TRACKS);
export const ASM_ITEMS: Item[] = itemsIn(ASM_TRACKS);
export const PY_ITEMS: Item[] = itemsIn(PY_TRACKS);
export const CIRC_ITEMS: Item[] = itemsIn(CIRC_TRACKS);
export const SQL_ITEMS: Item[] = itemsIn(SQL_TRACKS);
export { BOOK_ITEMS };
export const ITEMS: Item[] = [...C_ITEMS, ...ASM_ITEMS, ...PY_ITEMS, ...CIRC_ITEMS, ...SQL_ITEMS, ...BOOK_ITEMS];

const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
const ASM_IDS = new Set(ASM_ITEMS.map((i) => i.id));
const PY_IDS = new Set(PY_ITEMS.map((i) => i.id));
const CIRC_IDS = new Set(CIRC_ITEMS.map((i) => i.id));
const SQL_IDS = new Set(SQL_ITEMS.map((i) => i.id));
export const getItem = (id: string | null | undefined): Item | undefined => (id ? BY_ID.get(id) : undefined);
export const modeOfItem = (id: string): CodeMode => (SQL_IDS.has(id) ? "sql" : CIRC_IDS.has(id) ? "circ" : ASM_IDS.has(id) ? "asm" : PY_IDS.has(id) || BOOK_PY_IDS.has(id) ? "py" : "c");
export const trackOf = (id: string): Track | undefined => ALL_TRACKS.find((t) => t.modules.some((m) => m.items.some((i) => i.id === id)));
export const tracksOf = (mode: CodeMode): Track[] => (mode === "asm" ? ASM_TRACKS : mode === "py" ? PY_TRACKS : mode === "circ" ? CIRC_TRACKS : mode === "sql" ? SQL_TRACKS : TRACKS);
export const itemsOfMode = (mode: CodeMode): Item[] => (mode === "asm" ? ASM_ITEMS : mode === "py" ? PY_ITEMS : mode === "circ" ? CIRC_ITEMS : mode === "sql" ? SQL_ITEMS : C_ITEMS);
export const xpOfTrack = (t: Track): number => t.modules.reduce((s, m) => s + m.items.reduce((a, i) => a + i.xp, 0), 0);
export const totalXpOf = (mode: CodeMode): number => itemsOfMode(mode).reduce((s, i) => s + i.xp, 0);
/** XP total das trilhas de C (compatibilidade). */
export const TOTAL_XP = totalXpOf("c");
export const itemsOfTrack = (t: Track): Item[] => t.modules.flatMap((m) => m.items);
