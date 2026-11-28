import { algoritmos } from "./content/algoritmos";
import { ed1 } from "./content/ed1";
import { analise } from "./content/analise";
import { ed2 } from "./content/ed2";
import type { Item, Track } from "./types";

export const TRACKS: Track[] = [algoritmos, ed1, ed2, analise];

export const ITEMS: Item[] = TRACKS.flatMap((t) => t.modules.flatMap((m) => m.items));
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]));
export const getItem = (id: string | null | undefined): Item | undefined => (id ? BY_ID.get(id) : undefined);
export const trackOf = (id: string): Track | undefined => TRACKS.find((t) => t.modules.some((m) => m.items.some((i) => i.id === id)));
export const TOTAL_XP = ITEMS.reduce((s, i) => s + i.xp, 0);
export const xpOfTrack = (t: Track): number => t.modules.reduce((s, m) => s + m.items.reduce((a, i) => a + i.xp, 0), 0);
export const itemsOfTrack = (t: Track): Item[] => t.modules.flatMap((m) => m.items);
