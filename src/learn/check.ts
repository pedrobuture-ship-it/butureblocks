/** Compara saídas ignorando espaços no fim de cada linha e linhas vazias no fim. */
export function sameOutput(actual: string, expected: string): boolean {
  const norm = (s: string) =>
    s
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((l) => l.replace(/\s+$/, ""))
      .join("\n")
      .replace(/\n+$/, "");
  return norm(actual) === norm(expected);
}

export function rankFor(xp: number, total: number, lang: "pt" | "en" = "pt"): string {
  const f = total > 0 ? xp / total : 0;
  const ranks: [number, string][] =
    lang === "en"
      ? [
          [0, "Beginner"],
          [0.05, "Apprentice"],
          [0.2, "Practitioner"],
          [0.5, "Advanced"],
          [0.85, "Master"],
        ]
      : [
          [0, "Iniciante"],
          [0.05, "Aprendiz"],
          [0.2, "Praticante"],
          [0.5, "Avançado"],
          [0.85, "Mestre"],
        ];
  let name = ranks[0]?.[1] ?? "";
  for (const [min, n] of ranks) if (f >= min) name = n;
  return name;
}
