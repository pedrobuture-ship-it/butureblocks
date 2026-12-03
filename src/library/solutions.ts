import { ARQ_SOLUTIONS } from "./solutions_arq";
import { SO_SOLUTIONS } from "./solutions_so";

/** Soluções de referência das atividades dos livros (Python), por id. Os testes conferem cada uma no CPython e no tradutor. */
export const SOLUTIONS: Record<string, string> = { ...SO_SOLUTIONS, ...ARQ_SOLUTIONS };
