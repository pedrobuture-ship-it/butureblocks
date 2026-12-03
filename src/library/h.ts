// Ajudantes para escrever os livros. Cada página é um item das trilhas (aula, quiz ou exercício), então XP, estrelas,
// revisões e conquistas funcionam sem código novo. Os textos são escritos nos dois idiomas, [português, inglês].
import { lesson as pyLesson, type L2 } from "../learn/py/h";
import type { Lesson } from "../learn/types";

export { choice, mod, num, order, prog, quiz, r, track } from "../learn/py/h";
export type { L2 } from "../learn/py/h";

/** Um termo técnico que a página explica: vira um cartão do glossário quando a página é lida. */
export interface Term {
  id: string;
  term: L2;
  def: L2;
}

/** Termos de cada página, por id da página. */
export const TERMS: Record<string, Term[]> = {};

/** Página de texto. `terms` são os cartões do glossário que ela ensina: [id, [termo pt, en], [definição pt, en]]. */
export const page = (id: string, title: L2, body: L2, terms: [string, L2, L2][] = [], xp = 6): Lesson => {
  if (terms.length) TERMS[id] = terms.map(([tid, term, def]) => ({ id: tid, term, def }));
  return pyLesson(id, title, body, xp);
};
