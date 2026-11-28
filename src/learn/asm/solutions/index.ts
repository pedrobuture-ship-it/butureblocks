import { SOL as S1 } from "./fundamentos";
import { SOL as S2 } from "./fluxo";
import { SOL as S3 } from "./memoria";
import { SOL as S4 } from "./porDentro";

/** Soluções de referência (só os testes importam; o app não leva as respostas). */
export const SOL: Record<string, string> = { ...S1, ...S2, ...S3, ...S4 };
