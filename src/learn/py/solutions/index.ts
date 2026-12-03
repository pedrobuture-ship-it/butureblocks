import { SOL as A } from "./algoritmos";
import { SOL as A2 } from "./algoritmos2";
import { SOL as B } from "./baixo";
import { SOL as I } from "./ia";
import { SOL as M } from "./ml";

/** Soluções de referência dos exercícios e laboratórios de Python, por id. */
export const PY_SOLUTIONS: Record<string, string> = { ...A, ...A2, ...B, ...I, ...M };
