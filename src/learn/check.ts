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

export function rankFor(xp: number, total: number): string {
  const f = total > 0 ? xp / total : 0;
  const ranks: [number, string][] = [
    [0, "Iniciante"],
    [0.05, "Aprendiz"],
    [0.2, "Praticante"],
    [0.5, "Avançado"],
    [0.85, "Mestre"],
  ];
  let name = "Iniciante";
  for (const [min, n] of ranks) if (f >= min) name = n;
  return name;
}
