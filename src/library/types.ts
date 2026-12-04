import type { Track } from "../learn/types";
import type { L2 } from "./h";

export type BookStatus = "available" | "soon";

/** Um livro da estante. Os que estão "soon" só têm a capa. */
export interface Book {
  id: string;
  status: BookStatus;
  /** nome do ícone (ver BookCover) */
  icon: "server" | "layers" | "network" | "wrench" | "logic" | "shield";
  /** cor da capa (CSS) e do detalhe */
  color: string;
  accent: string;
  title: L2;
  subtitle: L2;
  /** uma frase na estante */
  blurb: L2;
  /** o conteúdo: cada capítulo é um módulo da trilha */
  track?: Track;
}
