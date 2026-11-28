import type { Track } from "../types";
import { fluxo } from "./content/fluxo";
import { fundamentos } from "./content/fundamentos";
import { memoria } from "./content/memoria";
import { porDentro } from "./content/porDentro";

/** As trilhas do Assembly Buture (x86-64, sintaxe Intel). */
export const ASM_TRACKS: Track[] = [fundamentos, fluxo, memoria, porDentro];
