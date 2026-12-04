import type { Item, Track } from "../learn/types";
import { arqModules } from "./content/arq";
import { cyModules } from "./content/ciber";
import { esModules } from "./content/es";
import { lgModules } from "./content/lg";
import { rdModules } from "./content/rd";
import { soModules } from "./content/so";
import { TERMS, track, type Term } from "./h";
import type { Book } from "./types";

const so = track(
  "bk-so",
  ["Sistemas Operacionais", "Operating Systems"],
  ["Unix, BSD, Linux, Windows e servidores, de um jeito humano.", "Unix, BSD, Linux, Windows and servers, in a human way."],
  soModules,
);

const arq = track(
  "bk-arq",
  ["Arquitetura de Software", "Software Architecture"],
  ["APIs, REST, frontend, backend, migrations e os termos que todo mundo usa.", "APIs, REST, frontend, backend, migrations and the terms everyone uses."],
  arqModules,
);

const rd = track(
  "bk-rd",
  ["Redes", "Networks"],
  ["IP, DNS, TCP, UDP, Wi-Fi e o caminho de um byte pelo mundo.", "IP, DNS, TCP, UDP, Wi-Fi and the path of a byte across the world."],
  rdModules,
);

const lg = track(
  "bk-lg",
  ["Lógica Computacional", "Computational Logic"],
  ["Proposições, tabelas-verdade, álgebra booleana, portas lógicas e provas.", "Propositions, truth tables, boolean algebra, logic gates and proofs."],
  lgModules,
);

const es = track(
  "bk-es",
  ["Engenharia de Software", "Software Engineering"],
  ["Requisitos, ágil, git, testes, revisão, versões e o trabalho em equipe.", "Requirements, agile, git, tests, review, releases and teamwork."],
  esModules,
);

const cy = track(
  "bk-cy",
  ["Cibersegurança", "Cybersecurity"],
  ["Ferramentas do Kali, redes, web, senhas, Wi-Fi, defesa e relatório, com ética e lei desde a primeira página.", "Kali tools, networks, web, passwords, Wi-Fi, defence and reporting, with ethics and law from page one."],
  cyModules,
);

/** A estante, na ordem em que aparece. Para um livro novo: uma linha aqui (e o conteúdo em `content/`). */
export const BOOKS: Book[] = [
  {
    id: "so",
    status: "available",
    icon: "server",
    color: "#2f6fdd",
    accent: "#9ec5ff",
    title: ["Sistemas Operacionais", "Operating Systems"],
    subtitle: ["Unix, BSD, Linux, Windows", "Unix, BSD, Linux, Windows"],
    blurb: ["O que existe entre o seu programa e o processador.", "What sits between your program and the processor."],
    track: so,
  },
  {
    id: "arq",
    status: "available",
    icon: "layers",
    color: "#c9731a",
    accent: "#ffd39a",
    title: ["Arquitetura de Software", "Software Architecture"],
    subtitle: ["API, REST, front, back, migrations", "API, REST, front, back, migrations"],
    blurb: ["Como as partes de um sistema conversam.", "How the parts of a system talk to each other."],
    track: arq,
  },
  {
    id: "redes",
    status: "available",
    icon: "network",
    color: "#188a8a",
    accent: "#9fe6e0",
    title: ["Redes", "Networks"],
    subtitle: ["IP, DNS, TCP e UDP", "IP, DNS, TCP and UDP"],
    blurb: ["Como um byte atravessa o mundo.", "How a byte crosses the world."],
    track: rd,
  },
  {
    id: "engsw",
    status: "available",
    icon: "wrench",
    color: "#7b4fd1",
    accent: "#d8c4ff",
    title: ["Engenharia de Software", "Software Engineering"],
    subtitle: ["Requisitos, testes, git e revisão", "Requirements, tests, git and review"],
    blurb: ["Como times constroem software que dura.", "How teams build software that lasts."],
    track: es,
  },
  {
    id: "logica",
    status: "available",
    icon: "logic",
    color: "#c2416b",
    accent: "#ffc2d4",
    title: ["Lógica Computacional", "Computational Logic"],
    subtitle: ["Proposições, tabelas-verdade, álgebra booleana", "Propositions, truth tables, boolean algebra"],
    blurb: ["O raciocínio por trás de cada if.", "The reasoning behind every if."],
    track: lg,
  },
  {
    id: "ciber",
    status: "available",
    icon: "shield",
    color: "#1f8f4e",
    accent: "#a6f0c0",
    title: ["Cibersegurança", "Cybersecurity"],
    subtitle: ["Kali, pentest ético, defesa e resposta", "Kali, ethical pentest, defence and response"],
    blurb: ["Atacar para entender, entender para defender.", "Attack to understand, understand to defend."],
    track: cy,
  },
];

export const BOOK_TRACKS: Track[] = BOOKS.flatMap((b) => (b.track ? [b.track] : []));
export const BOOK_ITEMS: Item[] = BOOK_TRACKS.flatMap((t) => t.modules.flatMap((m) => m.items));
/** Os exercícios dos livros são em Python (o app troca para o modo Python ao abrir). */
export const BOOK_PY_IDS: Set<string> = new Set(BOOK_ITEMS.filter((i) => i.kind === "program" || i.kind === "lab").map((i) => i.id));
export const bookOf = (id: string): Book | undefined => BOOKS.find((b) => b.id === id);
export const bookOfItem = (itemId: string): Book | undefined => BOOKS.find((b) => b.track?.modules.some((m) => m.items.some((i) => i.id === itemId)));

/** Todos os termos de todos os livros, na ordem da estante. */
export const ALL_TERMS: (Term & { page: string; book: string })[] = BOOKS.flatMap((b) =>
  (b.track?.modules ?? []).flatMap((m) => m.items.flatMap((i) => (TERMS[i.id] ?? []).map((t) => ({ ...t, page: i.id, book: b.id })))),
);

/** Termos que o leitor já coletou: os das páginas já lidas. */
export const collectedTerms = (completed: string[]): string[] => {
  const done = new Set(completed);
  return ALL_TERMS.filter((t) => done.has(t.page)).map((t) => t.id);
};
