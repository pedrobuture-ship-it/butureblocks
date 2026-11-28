import { api } from "@/lib/api";
import { dirname, isInside, norm } from "@/lib/paths";

export type StyleId = "buture" | "kr" | "allman";

/** Base comum: pensada para quem está aprendendo. Nunca reordena includes nem mexe no código, só em espaços. */
const BASE = {
  BasedOnStyle: "LLVM",
  IndentWidth: 4,
  TabWidth: 4,
  UseTab: "Never",
  ColumnLimit: 100,
  PointerAlignment: "Right",
  IndentCaseLabels: true,
  SpaceBeforeParens: "ControlStatements",
  AllowShortIfStatementsOnASingleLine: "Never",
  AllowShortLoopsOnASingleLine: false,
  AllowShortFunctionsOnASingleLine: "None",
  AllowShortBlocksOnASingleLine: "Never",
  AllowShortCaseLabelsOnASingleLine: false,
  MaxEmptyLinesToKeep: 1,
  KeepEmptyLinesAtTheStartOfBlocks: false,
  SortIncludes: "Never",
  ReflowComments: false,
} as const;

const BRACES: Record<StyleId, string> = {
  buture: "Attach", // if (x) {
  kr: "Linux", // chave da função na linha de baixo, o resto na mesma linha
  allman: "Allman", // toda chave na linha de baixo
};

export function styleConfig(id: StyleId): string {
  return JSON.stringify({ ...BASE, BreakBeforeBraces: BRACES[id] });
}

/**
 * Procura um `.clang-format` subindo a partir da pasta do arquivo (como o clang-format faz),
 * parando na raiz do projeto, ou depois de 4 níveis.
 */
export async function findProjectStyle(filePath: string | null, projectDir: string | null): Promise<string | null> {
  if (!filePath) return null;
  let dir = dirname(filePath);
  const root = projectDir ? norm(projectDir).replace(/\/+$/, "") : null;
  for (let i = 0; i < 4; i++) {
    try {
      const text = await api.readText(`${dir.replace(/\/+$/, "")}/.clang-format`);
      if (text.trim()) return text;
    } catch {
      /* não existe nessa pasta */
    }
    if (root && (norm(dir) === root || !isInside(root, dir))) break;
    const up = dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return null;
}
