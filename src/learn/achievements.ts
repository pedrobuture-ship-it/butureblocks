import { currentStreak, dayKey, levelOf, moduleFrac, totalXp, type Game } from "./game";
import { BOOK_TRACKS, collectedTerms } from "@/library/books";
import { ALL_TRACKS, ITEMS, TRACKS, ASM_TRACKS } from "./tracks";

export type AchGroup = "mastery" | "habit" | "explore";

export interface Ach {
  id: string;
  group: AchGroup;
  /** só aparece quando acontece (antes disso é "???" com uma pista) */
  hidden?: boolean;
  title: { pt: string; en: string };
  desc: { pt: string; en: string };
  test: (g: Game) => boolean;
}

const count = (g: Game, kind: string) => ITEMS.filter((i) => i.kind === kind && g.completed.includes(i.id)).length;
const starsTotal = (g: Game) => Object.values(g.stars).reduce((s, n) => s + n, 0);
const threeStar = (g: Game) => Object.values(g.stars).filter((n) => n >= 3).length;
const mod = (id: string) => ALL_TRACKS.flatMap((t) => t.modules).find((m) => m.id === id);
const modFrac = (id: string, g: Game) => {
  const m = mod(id);
  return m ? moduleFrac(m, g) : 0;
};
const modAllStars = (g: Game) => ALL_TRACKS.flatMap((t) => t.modules).some((m) => m.items.length >= 3 && m.items.every((i) => (g.stars[i.id] ?? 0) >= 3));
const trackDone = (id: string, g: Game) => {
  const t = ALL_TRACKS.find((x) => x.id === id);
  return !!t && t.modules.length > 0 && t.modules.every((m) => moduleFrac(m, g) >= 1);
};
const allDone = (list: typeof TRACKS, g: Game) => list.every((t) => t.modules.every((m) => moduleFrac(m, g) >= 1));
const anyAsm = (g: Game) => ASM_TRACKS.some((t) => t.modules.some((m) => m.items.some((i) => g.completed.includes(i.id))));
const anyC = (g: Game) => TRACKS.some((t) => t.modules.some((m) => m.items.some((i) => g.completed.includes(i.id))));

const bookPages = (g: Game) => g.completed.filter((id) => id.startsWith("bk-")).length;
const bookChapters = (g: Game) => BOOK_TRACKS.flatMap((t) => t.modules).filter((m) => m.items.length > 0 && moduleFrac(m, g) >= 1).length;
const booksDone = (g: Game) => BOOK_TRACKS.filter((t) => t.modules.length > 0 && t.modules.every((m) => moduleFrac(m, g) >= 1)).length;

export const ACHIEVEMENTS: Ach[] = [
  // domínio
  { id: "first", group: "mastery", title: { pt: "Primeiro passo", en: "First step" }, desc: { pt: "Conclua o primeiro item das trilhas.", en: "Complete your first track item." }, test: (g) => g.completed.length >= 1 },
  { id: "items5", group: "mastery", title: { pt: "Pegando o ritmo", en: "Getting into it" }, desc: { pt: "Conclua 5 itens.", en: "Complete 5 items." }, test: (g) => g.completed.length >= 5 },
  { id: "items25", group: "mastery", title: { pt: "Quase um hábito", en: "Almost a habit" }, desc: { pt: "Conclua 25 itens.", en: "Complete 25 items." }, test: (g) => g.completed.length >= 25 },
  { id: "items100", group: "mastery", title: { pt: "Centena", en: "A hundred" }, desc: { pt: "Conclua 100 itens.", en: "Complete 100 items." }, test: (g) => g.completed.length >= 100 },
  { id: "program1", group: "mastery", title: { pt: "Primeiro programa", en: "First program" }, desc: { pt: "Passe nos testes de um exercício de código.", en: "Pass the tests of a coding exercise." }, test: (g) => count(g, "program") >= 1 },
  { id: "program10", group: "mastery", title: { pt: "Mão na massa", en: "Hands on" }, desc: { pt: "Passe nos testes de 10 exercícios.", en: "Pass the tests of 10 exercises." }, test: (g) => count(g, "program") >= 10 },
  { id: "quiz1", group: "mastery", title: { pt: "Na ponta da língua", en: "On the tip of your tongue" }, desc: { pt: "Acerte tudo num quiz.", en: "Get a whole quiz right." }, test: (g) => count(g, "quiz") >= 1 },
  { id: "lab1", group: "mastery", title: { pt: "Cientista de algoritmos", en: "Algorithm scientist" }, desc: { pt: "Conclua um laboratório de análise.", en: "Complete an analysis lab." }, test: (g) => count(g, "lab") >= 1 },
  { id: "star3", group: "mastery", title: { pt: "Três estrelas", en: "Three stars" }, desc: { pt: "Conclua um exercício de primeira e sem dica.", en: "Complete an exercise on the first try with no hint." }, test: (g) => threeStar(g) >= 1 },
  { id: "star3x10", group: "mastery", title: { pt: "Sem ajuda", en: "No help" }, desc: { pt: "Ganhe três estrelas em 10 itens.", en: "Earn three stars on 10 items." }, test: (g) => threeStar(g) >= 10 },
  { id: "stars100", group: "mastery", title: { pt: "Céu estrelado", en: "Starry sky" }, desc: { pt: "Junte 100 estrelas.", en: "Collect 100 stars." }, test: (g) => starsTotal(g) >= 100 },
  { id: "pointers", group: "mastery", title: { pt: "Ponteiros sem medo", en: "Fearless pointers" }, desc: { pt: "Conclua 90% do módulo de ponteiros.", en: "Complete 90% of the pointers module." }, test: (g) => modFrac("a-ponteiros", g) >= 0.9 },
  { id: "trees", group: "mastery", title: { pt: "Árvore de pé", en: "Tree standing" }, desc: { pt: "Conclua o módulo de árvores binárias.", en: "Complete the binary trees module." }, test: (g) => modFrac("e2-arvores", g) >= 1 },
  { id: "registers", group: "mastery", title: { pt: "Registrador de bolso", en: "Pocket register" }, desc: { pt: "Conclua o módulo de registradores.", en: "Complete the registers module." }, test: (g) => modFrac("s1-regs", g) >= 1 },
  { id: "modstars", group: "mastery", title: { pt: "Tudo de primeira", en: "All first try" }, desc: { pt: "Três estrelas em todos os itens de um módulo.", en: "Three stars on every item of a module." }, test: modAllStars },
  { id: "track1", group: "mastery", title: { pt: "Trilha concluída", en: "Track complete" }, desc: { pt: "Conclua uma trilha inteira.", en: "Complete a whole track." }, test: (g) => ALL_TRACKS.some((t) => trackDone(t.id, g)) },
  { id: "allc", group: "mastery", title: { pt: "C de ponta a ponta", en: "C from end to end" }, desc: { pt: "Conclua as quatro trilhas de C.", en: "Complete all four C tracks." }, test: (g) => allDone(TRACKS, g) },
  { id: "allasm", group: "mastery", title: { pt: "Falando com o processador", en: "Talking to the processor" }, desc: { pt: "Conclua as quatro trilhas de Assembly.", en: "Complete all four Assembly tracks." }, test: (g) => allDone(ASM_TRACKS, g) },
  // hábito
  { id: "streak3", group: "habit", title: { pt: "Três dias seguidos", en: "Three days in a row" }, desc: { pt: "Bata a meta do dia 3 dias seguidos.", en: "Reach the daily goal 3 days in a row." }, test: (g) => g.streak.best >= 3 },
  { id: "streak7", group: "habit", title: { pt: "Uma semana", en: "One week" }, desc: { pt: "7 dias seguidos.", en: "7 days in a row." }, test: (g) => g.streak.best >= 7 },
  { id: "streak30", group: "habit", title: { pt: "Um mês de coruja", en: "A month of owl" }, desc: { pt: "30 dias seguidos.", en: "30 days in a row." }, test: (g) => g.streak.best >= 30 },
  { id: "goal5", group: "habit", title: { pt: "Meta batida", en: "Goal reached" }, desc: { pt: "Bata a meta do dia em 5 dias diferentes.", en: "Reach the daily goal on 5 different days." }, test: (g) => g.stats.goalDays >= 5 },
  { id: "review1", group: "habit", title: { pt: "Lembrou!", en: "Remembered!" }, desc: { pt: "Faça sua primeira revisão.", en: "Do your first review." }, test: (g) => g.stats.reviewsDone >= 1 },
  { id: "review50", group: "habit", title: { pt: "Memória de elefante", en: "Elephant memory" }, desc: { pt: "Acerte 50 revisões.", en: "Pass 50 reviews." }, test: (g) => g.stats.reviewsPassed >= 50 },
  { id: "level5", group: "habit", title: { pt: "Nível 5", en: "Level 5" }, desc: { pt: "Chegue ao nível 5.", en: "Reach level 5." }, test: (g) => levelOf(totalXp(g, ITEMS)).level >= 5 },
  { id: "level10", group: "habit", title: { pt: "Nível 10", en: "Level 10" }, desc: { pt: "Chegue ao nível 10.", en: "Reach level 10." }, test: (g) => levelOf(totalXp(g, ITEMS)).level >= 10 },
  { id: "level20", group: "habit", title: { pt: "Nível 20", en: "Level 20" }, desc: { pt: "Chegue ao nível 20.", en: "Reach level 20." }, test: (g) => levelOf(totalXp(g, ITEMS)).level >= 20 },
  // exploração
  { id: "challenge1", group: "explore", title: { pt: "Prova de fogo", en: "Trial by fire" }, desc: { pt: "Vença o desafio de um módulo.", en: "Beat a module challenge." }, test: (g) => g.challenges.length >= 1 },
  { id: "explorer", group: "explore", title: { pt: "Explorador", en: "Explorer" }, desc: { pt: "Abra um módulo à força.", en: "Unlock a module by force." }, test: (g) => g.forced.length >= 1 },
  { id: "nohint10", group: "explore", title: { pt: "Sem dicas", en: "No hints" }, desc: { pt: "Conclua 10 itens sem abrir a dica.", en: "Complete 10 items without opening the hint." }, test: (g) => g.stats.noHint >= 10 },
  { id: "bothlangs", group: "explore", title: { pt: "Bilíngue", en: "Bilingual" }, desc: { pt: "Conclua itens em C e em Assembly.", en: "Complete items in both C and Assembly." }, test: (g) => anyC(g) && anyAsm(g) },
  { id: "nightowl", group: "explore", hidden: true, title: { pt: "Corujão", en: "Night owl" }, desc: { pt: "Estude de madrugada.", en: "Study in the small hours." }, test: (g) => g.stats.nightOwl },
  // Biblioteca
  { id: "bkfirst", group: "explore", title: { pt: "Primeira página", en: "First page" }, desc: { pt: "Leia uma página de um livro da Biblioteca.", en: "Read a page of a Library book." }, test: (g) => bookPages(g) >= 1 },
  { id: "bkchapter", group: "explore", title: { pt: "Capítulo lido", en: "Chapter read" }, desc: { pt: "Conclua um capítulo de um livro.", en: "Complete a chapter of a book." }, test: (g) => bookChapters(g) >= 1 },
  { id: "bkchapter5", group: "explore", title: { pt: "Rato de biblioteca", en: "Bookworm" }, desc: { pt: "Conclua 5 capítulos.", en: "Complete 5 chapters." }, test: (g) => bookChapters(g) >= 5 },
  { id: "bkbook", group: "explore", title: { pt: "Livro fechado", en: "Book closed" }, desc: { pt: "Conclua um livro inteiro.", en: "Finish a whole book." }, test: (g) => booksDone(g) >= 1 },
  { id: "bkall", group: "explore", title: { pt: "Bibliotecário", en: "Librarian" }, desc: { pt: "Conclua todos os livros disponíveis.", en: "Finish every available book." }, test: (g) => BOOK_TRACKS.length > 0 && booksDone(g) === BOOK_TRACKS.length },
  { id: "bkterms", group: "explore", title: { pt: "Colecionador", en: "Collector" }, desc: { pt: "Colete 30 termos no glossário.", en: "Collect 30 glossary terms." }, test: (g) => collectedTerms(g.completed).length >= 30 },
  { id: "bknight", group: "explore", hidden: true, title: { pt: "Leitura noturna", en: "Night reading" }, desc: { pt: "Leia um livro de madrugada.", en: "Read a book in the small hours." }, test: (g) => g.stats.nightOwl && bookPages(g) >= 1 },
  { id: "perfect", group: "explore", hidden: true, title: { pt: "Perfeccionista", en: "Perfectionist" }, desc: { pt: "Dez itens de primeira.", en: "Ten items on the first try." }, test: (g) => g.stats.firstTry >= 10 },
];

/** Conquistas que acabaram de ser cumpridas (e ainda não estavam salvas). */
export function newlyUnlocked(g: Game): Ach[] {
  return ACHIEVEMENTS.filter((a) => !g.achievements[a.id] && a.test(g));
}

export const streakNow = (g: Game, today = dayKey()) => currentStreak(g.streak, today);
