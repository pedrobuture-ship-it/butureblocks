import { ARQ_SOLUTIONS } from "./solutions_arq";
import { CY_SOLUTIONS } from "./solutions_cy";
import { ES_SOLUTIONS } from "./solutions_es";
import { LG_SOLUTIONS } from "./solutions_lg";
import { RD_SOLUTIONS } from "./solutions_rd";
import { SO_SOLUTIONS } from "./solutions_so";

/** Soluções de referência das atividades dos livros (Python), por id. Os testes conferem cada uma no CPython e no tradutor. */
export const SOLUTIONS: Record<string, string> = { ...SO_SOLUTIONS, ...ARQ_SOLUTIONS, ...RD_SOLUTIONS, ...LG_SOLUTIONS, ...ES_SOLUTIONS, ...CY_SOLUTIONS };
